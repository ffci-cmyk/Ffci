import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type Request, type Response, type NextFunction } from 'express';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import {
  banners,
  contactMessages,
  events,
  galleryItems,
  members,
  membershipApplications,
  newsArticles,
} from './src/db/schema.ts';
import {
  addNewsletterSubscriber,
  createContactMessage,
  createEventRegistration,
  createMembershipApplication,
  getAdminOverview,
  getPublicBootstrap,
  markApplicationPaymentVerified,
  upsertUser,
} from './src/db/queries.ts';
import {
  isAuthorizedAdminEmail,
  requireAdmin,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  generateApplicationRef,
  getMembershipTier,
  sanitizeUrl,
  slugify,
  verifySpamCheck,
} from './src/utils/validation.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

// Basic per-IP rate limiting for public form submissions
const submissionBuckets = new Map<string, number[]>();
function checkRateLimit(ip: string, limit = 15, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const prev = submissionBuckets.get(ip) ?? [];
  const active = prev.filter((ts) => now - ts < windowMs);
  if (active.length >= limit) {
    submissionBuckets.set(ip, active);
    return false;
  }
  active.push(now);
  submissionBuckets.set(ip, active);
  return true;
}

function getRazorpayConfig() {
  const keyId = (process.env['RAZORPAY_KEY_ID'] ?? '').trim();
  const keySecret = (process.env['RAZORPAY_KEY_SECRET'] ?? '').trim();
  return {
    configured: Boolean(keyId && keySecret),
    keyId,
    keySecret,
  };
}

const spamSchema = z.object({
  honeypot: z.string().max(200).optional().default(''),
  challengeA: z.number().int().min(1).max(20),
  challengeB: z.number().int().min(1).max(20),
  challengeAnswer: z.string().min(1).max(10),
  formLoadedAt: z.number().finite(),
});

// Public site bootstrap
app.get('/api/site-data', async (_req: Request, res: Response) => {
  try {
    const data = await getPublicBootstrap();
    res.json({
      ...data,
      razorpayConfigured: getRazorpayConfig().configured,
    });
  } catch (error) {
    console.error('GET /api/site-data failed:', error);
    res.status(500).json({ error: 'Unable to load council content right now.' });
  }
});

// Public event registration
app.post('/api/events/:id/register', async (req: Request, res: Response) => {
  const ip = req.ip ?? 'unknown';
  if (!checkRateLimit(`event:${ip}`, 12)) {
    res.status(429).json({ error: 'Too many submissions. Please try again later.' });
    return;
  }

  const eventId = Number(req.params['id']);
  if (!Number.isInteger(eventId) || eventId <= 0) {
    res.status(400).json({ error: 'Invalid event identifier.' });
    return;
  }

  const schema = z
    .object({
      fullName: z.string().trim().min(2).max(120),
      email: z.string().trim().email().max(160),
      phone: z.string().trim().min(6).max(32),
      organization: z.string().trim().max(160).optional().default(''),
      attendeeRole: z.enum(['Designer', 'Buyer', 'Press', 'Student', 'Guest', 'Partner']),
    })
    .merge(spamSchema);

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all required registration fields.' });
    return;
  }

  const spam = verifySpamCheck(parsed.data);
  if (!spam.ok) {
    res.status(400).json({ error: spam.reason });
    return;
  }

  try {
    const created = await createEventRegistration({
      eventId,
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      organization: parsed.data.organization,
      attendeeRole: parsed.data.attendeeRole,
    });
    if (!created) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }
    res.status(201).json({
      message: `Registration received for ${created.eventTitle}.`,
      registrationId: created.registration.id,
    });
  } catch (error) {
    console.error('Event registration error:', error);
    res.status(500).json({ error: 'Could not save event registration. Please try again.' });
  }
});

// Public newsletter subscription
app.post('/api/newsletter', async (req: Request, res: Response) => {
  const ip = req.ip ?? 'unknown';
  if (!checkRateLimit(`news:${ip}`, 10)) {
    res.status(429).json({ error: 'Too many requests. Please try again later.' });
    return;
  }

  const schema = z.object({
    email: z.string().trim().email().max(160),
    honeypot: z.string().max(200).optional().default(''),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (parsed.data.honeypot.trim().length > 0) {
    res.status(400).json({ error: 'Subscription rejected.' });
    return;
  }

  try {
    await addNewsletterSubscriber(parsed.data.email.toLowerCase());
    res.status(201).json({ message: 'Thank you for subscribing to the FFCI dispatch.' });
  } catch (error) {
    console.error('Newsletter error:', error);
    res.status(500).json({ error: 'Unable to complete subscription right now.' });
  }
});

// Public contact form
app.post('/api/contact', async (req: Request, res: Response) => {
  const ip = req.ip ?? 'unknown';
  if (!checkRateLimit(`contact:${ip}`, 10)) {
    res.status(429).json({ error: 'Too many messages sent. Please wait before trying again.' });
    return;
  }

  const schema = z
    .object({
      fullName: z.string().trim().min(2).max(120),
      email: z.string().trim().email().max(160),
      subject: z.string().trim().min(3).max(160),
      message: z.string().trim().min(10).max(2000),
    })
    .merge(spamSchema);

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all required contact fields.' });
    return;
  }

  const spam = verifySpamCheck(parsed.data);
  if (!spam.ok) {
    res.status(400).json({ error: spam.reason });
    return;
  }

  try {
    const saved = await createContactMessage({
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });
    res.status(201).json({
      message: 'Your inquiry has been delivered to the FFCI secretariat.',
      id: saved.id,
    });
  } catch (error) {
    console.error('Contact error:', error);
    res.status(500).json({ error: 'Unable to send message right now.' });
  }
});

// Membership application + optional Razorpay order creation
app.post('/api/membership/apply', async (req: Request, res: Response) => {
  const ip = req.ip ?? 'unknown';
  if (!checkRateLimit(`membership:${ip}`, 10)) {
    res.status(429).json({ error: 'Too many applications submitted. Please try again later.' });
    return;
  }

  const schema = z
    .object({
      category: z.enum(['designer', 'student', 'institute', 'brand']),
      applicantName: z.string().trim().min(2).max(120),
      brandOrInstitute: z.string().trim().min(2).max(160),
      email: z.string().trim().email().max(160),
      phone: z.string().trim().min(6).max(32),
      city: z.string().trim().min(2).max(80),
      portfolioUrl: z.string().trim().max(300).optional().default(''),
      statement: z.string().trim().min(20).max(2000),
    })
    .merge(spamSchema);

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all required application fields.' });
    return;
  }

  const spam = verifySpamCheck(parsed.data);
  if (!spam.ok) {
    res.status(400).json({ error: spam.reason });
    return;
  }

  const tier = getMembershipTier(parsed.data.category);
  if (!tier) {
    res.status(400).json({ error: 'Selected membership category is invalid.' });
    return;
  }

  const safePortfolioUrl = parsed.data.portfolioUrl ? sanitizeUrl(parsed.data.portfolioUrl) : '';
  if (parsed.data.portfolioUrl && !safePortfolioUrl) {
    res.status(400).json({ error: 'Portfolio link must start with https:// or http://.' });
    return;
  }

  const referenceCode = generateApplicationRef(Math.floor(1000 + Math.random() * 8999));
  const razorpay = getRazorpayConfig();
  let razorpayOrderId = '';
  let paymentStatus = 'pending_configuration';

  if (razorpay.configured) {
    try {
      const authHeader = Buffer.from(`${razorpay.keyId}:${razorpay.keySecret}`).toString('base64');
      const orderResp = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: tier.placeholderAmountInr * 100,
          currency: 'INR',
          receipt: referenceCode,
          notes: {
            category: tier.id,
            applicantEmail: parsed.data.email,
          },
        }),
      });
      if (orderResp.ok) {
        const orderData = (await orderResp.json()) as { id?: string };
        if (orderData.id) {
          razorpayOrderId = orderData.id;
          paymentStatus = 'awaiting_payment';
        }
      }
    } catch (error) {
      console.error('Razorpay order creation failed:', error);
      paymentStatus = 'awaiting_payment';
    }
  }

  try {
    const saved = await createMembershipApplication({
      referenceCode,
      category: tier.label,
      applicantName: parsed.data.applicantName,
      brandOrInstitute: parsed.data.brandOrInstitute,
      email: parsed.data.email,
      phone: parsed.data.phone,
      city: parsed.data.city,
      portfolioUrl: safePortfolioUrl,
      statement: parsed.data.statement,
      feeLabel: tier.feeLabel,
      amountInr: tier.placeholderAmountInr,
      paymentStatus,
      razorpayOrderId,
    });

    res.status(201).json({
      application: {
        id: saved.id,
        referenceCode: saved.referenceCode,
        category: saved.category,
        feeLabel: saved.feeLabel,
        amountInr: saved.amountInr,
        paymentStatus: saved.paymentStatus,
        razorpayOrderId: saved.razorpayOrderId,
      },
      razorpay: razorpay.configured && razorpayOrderId
        ? {
            configured: true,
            keyId: razorpay.keyId,
            orderId: razorpayOrderId,
            amountPaise: tier.placeholderAmountInr * 100,
            currency: 'INR',
          }
        : { configured: false },
    });
  } catch (error) {
    console.error('Membership application save error:', error);
    res.status(500).json({ error: 'Unable to submit membership application right now.' });
  }
});

// Razorpay HMAC-SHA256 verification
app.post('/api/razorpay/verify', async (req: Request, res: Response) => {
  const razorpay = getRazorpayConfig();
  if (!razorpay.configured) {
    res.status(503).json({ error: 'Razorpay credentials are not configured on the server.' });
    return;
  }

  const schema = z.object({
    referenceCode: z.string().trim().min(4).max(40),
    razorpay_order_id: z.string().trim().min(4).max(120),
    razorpay_payment_id: z.string().trim().min(4).max(120),
    razorpay_signature: z.string().trim().min(10).max(200),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid payment verification payload.' });
    return;
  }

  const expected = crypto
    .createHmac('sha256', razorpay.keySecret)
    .update(`${parsed.data.razorpay_order_id}|${parsed.data.razorpay_payment_id}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(parsed.data.razorpay_signature, 'utf8');
  const matches =
    expectedBuf.length === receivedBuf.length && crypto.timingSafeEqual(expectedBuf, receivedBuf);

  if (!matches) {
    res.status(400).json({ error: 'Payment signature verification failed.' });
    return;
  }

  try {
    const updated = await markApplicationPaymentVerified(
      parsed.data.referenceCode,
      parsed.data.razorpay_order_id,
      parsed.data.razorpay_payment_id,
    );
    if (!updated) {
      res.status(404).json({ error: 'Membership application not found.' });
      return;
    }
    res.json({ verified: true, paymentStatus: updated.paymentStatus });
  } catch (error) {
    console.error('Payment verification update failed:', error);
    res.status(500).json({ error: 'Could not update payment status.' });
  }
});

// Authenticated user profile check
app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const uid = req.user?.uid ?? '';
    const email = req.user?.email ?? '';
    const displayName = typeof req.user?.name === 'string' ? req.user.name : '';
    const isAdmin = Boolean(req.user?.email_verified) && isAuthorizedAdminEmail(email);

    await upsertUser(uid, email, displayName, isAdmin ? 'admin' : 'viewer');

    res.json({
      user: { uid, email, displayName, isAdmin },
    });
  } catch (error) {
    console.error('GET /api/auth/me failed:', error);
    res.status(500).json({ error: 'Unable to verify account status.' });
  }
});

// Admin overview
app.get('/api/admin/overview', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const overview = await getAdminOverview();
    res.json({
      ...overview,
      razorpayConfigured: getRazorpayConfig().configured,
    });
  } catch (error) {
    console.error('GET /api/admin/overview failed:', error);
    res.status(500).json({ error: 'Unable to load admin records.' });
  }
});

// Admin: Create / delete Events
app.post('/api/admin/events', requireAdmin, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    title: z.string().trim().min(3).max(180),
    category: z.string().trim().min(2).max(60),
    status: z.enum(['upcoming', 'past']),
    dateLabel: z.string().trim().min(2).max(120),
    venue: z.string().trim().min(2).max(160),
    city: z.string().trim().min(2).max(80),
    summary: z.string().trim().min(10).max(800),
    scheduleNotes: z.string().trim().min(5).max(800),
    plateLabel: z.string().trim().min(2).max(120).optional().default('Event Plate Placeholder'),
    capacityLabel: z.string().trim().max(80).optional().default('[Capacity Placeholder]'),
    featured: z.boolean().optional().default(false),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid event fields.' });
    return;
  }
  try {
    const baseSlug = slugify(parsed.data.title) || 'ffci-event';
    const [row] = await db
      .insert(events)
      .values({ ...parsed.data, slug: `${baseSlug}-${Date.now().toString(36)}` })
      .returning();
    res.status(201).json({ event: row });
  } catch (error) {
    console.error('POST /api/admin/events failed:', error);
    res.status(500).json({ error: 'Could not create event.' });
  }
});

app.delete('/api/admin/events/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid event ID.' });
    return;
  }
  try {
    await db.delete(events).where(eq(events.id, id));
    res.json({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/admin/events failed:', error);
    res.status(500).json({ error: 'Could not delete event.' });
  }
});

// Admin: Create / delete Members
app.post('/api/admin/members', requireAdmin, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(120),
    labelName: z.string().trim().min(2).max(140),
    city: z.string().trim().min(2).max(80),
    category: z.enum(['Designer', 'Student', 'Institute', 'Brand']),
    specialty: z.string().trim().min(2).max(120),
    bio: z.string().trim().min(10).max(1200),
    collectionsNote: z.string().trim().max(400).optional().default('[Collection Placeholder]'),
    websiteUrl: z.string().trim().max(300).optional().default(''),
    instagramHandle: z.string().trim().max(80).optional().default(''),
    plateLabel: z.string().trim().max(120).optional().default('Member Portrait Placeholder'),
    featured: z.boolean().optional().default(false),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid member fields.' });
    return;
  }
  const safeWebsite = parsed.data.websiteUrl ? sanitizeUrl(parsed.data.websiteUrl) : '';
  try {
    const baseSlug = slugify(parsed.data.name) || 'ffci-member';
    const [row] = await db
      .insert(members)
      .values({
        ...parsed.data,
        websiteUrl: safeWebsite,
        slug: `${baseSlug}-${Date.now().toString(36)}`,
      })
      .returning();
    res.status(201).json({ member: row });
  } catch (error) {
    console.error('POST /api/admin/members failed:', error);
    res.status(500).json({ error: 'Could not create member.' });
  }
});

app.delete('/api/admin/members/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid member ID.' });
    return;
  }
  try {
    await db.delete(members).where(eq(members.id, id));
    res.json({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/admin/members failed:', error);
    res.status(500).json({ error: 'Could not delete member.' });
  }
});

// Admin: Update application review status
app.patch('/api/admin/applications/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params['id']);
  const schema = z.object({
    reviewStatus: z.enum(['submitted', 'under_review', 'approved', 'declined']),
  });
  const parsed = schema.safeParse(req.body);
  if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
    res.status(400).json({ error: 'Invalid application status update.' });
    return;
  }
  try {
    const [row] = await db
      .update(membershipApplications)
      .set({ reviewStatus: parsed.data.reviewStatus })
      .where(eq(membershipApplications.id, id))
      .returning();
    if (!row) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    res.json({ application: row });
  } catch (error) {
    console.error('PATCH /api/admin/applications failed:', error);
    res.status(500).json({ error: 'Could not update application status.' });
  }
});

// Admin: Create / delete News
app.post('/api/admin/news', requireAdmin, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    title: z.string().trim().min(3).max(200),
    category: z.string().trim().min(2).max(60),
    excerpt: z.string().trim().min(10).max(500),
    body: z.string().trim().min(20).max(8000),
    authorName: z.string().trim().min(2).max(100),
    publishedLabel: z.string().trim().min(2).max(60),
    readTimeLabel: z.string().trim().max(40).optional().default('4 min read'),
    plateLabel: z.string().trim().max(120).optional().default('Journal Plate Placeholder'),
    featured: z.boolean().optional().default(false),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid article fields.' });
    return;
  }
  try {
    const baseSlug = slugify(parsed.data.title) || 'ffci-article';
    const [row] = await db
      .insert(newsArticles)
      .values({ ...parsed.data, slug: `${baseSlug}-${Date.now().toString(36)}` })
      .returning();
    res.status(201).json({ article: row });
  } catch (error) {
    console.error('POST /api/admin/news failed:', error);
    res.status(500).json({ error: 'Could not publish article.' });
  }
});

app.delete('/api/admin/news/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid article ID.' });
    return;
  }
  try {
    await db.delete(newsArticles).where(eq(newsArticles.id, id));
    res.json({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/admin/news failed:', error);
    res.status(500).json({ error: 'Could not delete article.' });
  }
});

// Admin: Create / delete Gallery items
app.post('/api/admin/gallery', requireAdmin, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    title: z.string().trim().min(2).max(160),
    mediaType: z.enum(['photo', 'video']),
    year: z.string().trim().regex(/^\d{4}$/),
    eventName: z.string().trim().min(2).max(160),
    caption: z.string().trim().min(5).max(500),
    plateLabel: z.string().trim().max(120).optional().default('Archive Plate Placeholder'),
    creditLabel: z.string().trim().max(120).optional().default('[Credit Placeholder]'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid gallery item fields.' });
    return;
  }
  try {
    const [row] = await db.insert(galleryItems).values(parsed.data).returning();
    res.status(201).json({ item: row });
  } catch (error) {
    console.error('POST /api/admin/gallery failed:', error);
    res.status(500).json({ error: 'Could not add gallery item.' });
  }
});

app.delete('/api/admin/gallery/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid gallery item ID.' });
    return;
  }
  try {
    await db.delete(galleryItems).where(eq(galleryItems.id, id));
    res.json({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/admin/gallery failed:', error);
    res.status(500).json({ error: 'Could not delete gallery item.' });
  }
});

// Admin: Create / toggle / delete Homepage Banners
app.post('/api/admin/banners', requireAdmin, async (req: AuthRequest, res: Response) => {
  const schema = z.object({
    title: z.string().trim().min(3).max(140),
    subtitle: z.string().trim().min(5).max(320),
    ctaLabel: z.string().trim().min(2).max(60),
    ctaHref: z.string().trim().min(1).max(200),
    plateLabel: z.string().trim().max(120).optional().default('Hero Visual Placeholder'),
    mediaType: z.enum(['editorial-slide', 'video-placeholder']).optional().default('editorial-slide'),
    theme: z.enum(['dark', 'light']).optional().default('dark'),
    sortOrder: z.number().int().min(0).max(99).optional().default(0),
    active: z.boolean().optional().default(true),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid banner fields.' });
    return;
  }
  const safeHref = sanitizeUrl(parsed.data.ctaHref) || '/';
  try {
    const [row] = await db
      .insert(banners)
      .values({ ...parsed.data, ctaHref: safeHref })
      .returning();
    res.status(201).json({ banner: row });
  } catch (error) {
    console.error('POST /api/admin/banners failed:', error);
    res.status(500).json({ error: 'Could not create banner.' });
  }
});

app.patch('/api/admin/banners/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params['id']);
  const schema = z.object({ active: z.boolean() });
  const parsed = schema.safeParse(req.body);
  if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
    res.status(400).json({ error: 'Invalid banner update.' });
    return;
  }
  try {
    const [row] = await db
      .update(banners)
      .set({ active: parsed.data.active })
      .where(eq(banners.id, id))
      .returning();
    if (!row) {
      res.status(404).json({ error: 'Banner not found.' });
      return;
    }
    res.json({ banner: row });
  } catch (error) {
    console.error('PATCH /api/admin/banners failed:', error);
    res.status(500).json({ error: 'Could not update banner.' });
  }
});

app.delete('/api/admin/banners/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params['id']);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid banner ID.' });
    return;
  }
  try {
    await db.delete(banners).where(eq(banners.id, id));
    res.json({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/admin/banners failed:', error);
    res.status(500).json({ error: 'Could not delete banner.' });
  }
});

// Admin: Mark contact message reviewed
app.patch('/api/admin/messages/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params['id']);
  const schema = z.object({ status: z.enum(['new', 'reviewed']) });
  const parsed = schema.safeParse(req.body);
  if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
    res.status(400).json({ error: 'Invalid message update.' });
    return;
  }
  try {
    const [row] = await db
      .update(contactMessages)
      .set({ status: parsed.data.status })
      .where(eq(contactMessages.id, id))
      .returning();
    if (!row) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    res.json({ message: row });
  } catch (error) {
    console.error('PATCH /api/admin/messages failed:', error);
    res.status(500).json({ error: 'Could not update message status.' });
  }
});

// Unknown API routes return JSON 404
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Global error guard
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

async function startServer() {
  const isProd = process.env['NODE_ENV'] === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env['PORT'] ?? 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`FFCI server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
