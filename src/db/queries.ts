import { asc, count, desc, eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  banners,
  contactMessages,
  eventRegistrations,
  events,
  galleryItems,
  members,
  membershipApplications,
  newsArticles,
  newsletterSubscribers,
  users,
} from './schema.ts';
import {
  SEED_BANNERS,
  SEED_EVENTS,
  SEED_GALLERY,
  SEED_MEMBERS,
  SEED_NEWS,
} from './seedData.ts';

let seedingPromise: Promise<void> | null = null;

function wrapDbError(context: string, error: unknown): Error {
  console.error(`${context}:`, error);
  return new Error('Database operation failed. Please try again shortly.', { cause: error });
}

export async function ensureSeeded(): Promise<void> {
  if (seedingPromise) {
    return seedingPromise;
  }

  seedingPromise = (async () => {
    try {
      const [{ value: bannerCount }] = await db.select({ value: count() }).from(banners);
      if (bannerCount === 0) {
        await db.insert(banners).values(SEED_BANNERS);
      }

      const [{ value: eventCount }] = await db.select({ value: count() }).from(events);
      if (eventCount === 0) {
        await db.insert(events).values(SEED_EVENTS).onConflictDoNothing();
      }

      const [{ value: memberCount }] = await db.select({ value: count() }).from(members);
      if (memberCount === 0) {
        await db.insert(members).values(SEED_MEMBERS).onConflictDoNothing();
      }

      const [{ value: newsCount }] = await db.select({ value: count() }).from(newsArticles);
      if (newsCount === 0) {
        await db.insert(newsArticles).values(SEED_NEWS).onConflictDoNothing();
      }

      const [{ value: galleryCount }] = await db.select({ value: count() }).from(galleryItems);
      if (galleryCount === 0) {
        await db.insert(galleryItems).values(SEED_GALLERY);
      }
    } catch (error) {
      seedingPromise = null;
      throw wrapDbError('Seed check failed', error);
    }
  })();

  return seedingPromise;
}

export async function upsertUser(
  uid: string,
  email: string,
  displayName: string,
  role: string,
) {
  try {
    const [row] = await db
      .insert(users)
      .values({ uid, email, displayName, role })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, displayName, role },
      })
      .returning();
    return row;
  } catch (error) {
    throw wrapDbError('Failed to upsert user', error);
  }
}

export async function getPublicBootstrap() {
  try {
    await ensureSeeded();
    const [bannerRows, eventRows, regCounts, memberRows, newsRows, galleryRows] = await Promise.all([
      db
        .select()
        .from(banners)
        .where(eq(banners.active, true))
        .orderBy(asc(banners.sortOrder), asc(banners.id)),
      db.select().from(events).orderBy(desc(events.status), desc(events.featured), asc(events.id)),
      db
        .select({
          eventId: eventRegistrations.eventId,
          total: sql<number>`count(*)::int`,
        })
        .from(eventRegistrations)
        .groupBy(eventRegistrations.eventId),
      db.select().from(members).orderBy(desc(members.featured), asc(members.id)),
      db.select().from(newsArticles).orderBy(desc(newsArticles.featured), asc(newsArticles.id)),
      db.select().from(galleryItems).orderBy(desc(galleryItems.year), asc(galleryItems.id)),
    ]);

    const countMap = new Map<number, number>();
    for (const row of regCounts) {
      countMap.set(row.eventId, row.total);
    }

    return {
      banners: bannerRows,
      events: eventRows.map((ev) => ({
        ...ev,
        registrationCount: countMap.get(ev.id) ?? 0,
      })),
      members: memberRows,
      news: newsRows,
      gallery: galleryRows,
    };
  } catch (error) {
    throw wrapDbError('Failed to load site data', error);
  }
}

export async function createEventRegistration(input: {
  eventId: number;
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  attendeeRole: string;
}) {
  try {
    const [existingEvent] = await db
      .select({ id: events.id, status: events.status, title: events.title })
      .from(events)
      .where(eq(events.id, input.eventId))
      .limit(1);
    if (!existingEvent) {
      return null;
    }
    const [row] = await db.insert(eventRegistrations).values(input).returning();
    return { registration: row, eventTitle: existingEvent.title };
  } catch (error) {
    throw wrapDbError('Failed to create event registration', error);
  }
}

export async function createMembershipApplication(input: {
  referenceCode: string;
  category: string;
  applicantName: string;
  brandOrInstitute: string;
  email: string;
  phone: string;
  city: string;
  portfolioUrl: string;
  statement: string;
  feeLabel: string;
  amountInr: number;
  paymentStatus: string;
  razorpayOrderId: string;
}) {
  try {
    const [row] = await db.insert(membershipApplications).values(input).returning();
    return row;
  } catch (error) {
    throw wrapDbError('Failed to save membership application', error);
  }
}

export async function markApplicationPaymentVerified(
  referenceCode: string,
  razorpayOrderId: string,
  razorpayPaymentId: string,
) {
  try {
    const [row] = await db
      .update(membershipApplications)
      .set({
        paymentStatus: 'paid',
        razorpayOrderId,
        razorpayPaymentId,
      })
      .where(eq(membershipApplications.referenceCode, referenceCode))
      .returning();
    return row ?? null;
  } catch (error) {
    throw wrapDbError('Failed to verify payment record', error);
  }
}

export async function addNewsletterSubscriber(email: string) {
  try {
    await db
      .insert(newsletterSubscribers)
      .values({ email })
      .onConflictDoNothing({ target: newsletterSubscribers.email });
    return { email };
  } catch (error) {
    throw wrapDbError('Failed to save newsletter subscription', error);
  }
}

export async function createContactMessage(input: {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}) {
  try {
    const [row] = await db.insert(contactMessages).values(input).returning();
    return row;
  } catch (error) {
    throw wrapDbError('Failed to save contact message', error);
  }
}

export async function getAdminOverview() {
  try {
    await ensureSeeded();
    const [
      bannerRows,
      eventRows,
      regCounts,
      memberRows,
      appRows,
      newsRows,
      galleryRows,
      messageRows,
      subscriberRows,
    ] = await Promise.all([
      db.select().from(banners).orderBy(asc(banners.sortOrder), asc(banners.id)),
      db.select().from(events).orderBy(desc(events.id)),
      db
        .select({
          eventId: eventRegistrations.eventId,
          total: sql<number>`count(*)::int`,
        })
        .from(eventRegistrations)
        .groupBy(eventRegistrations.eventId),
      db.select().from(members).orderBy(desc(members.id)),
      db.select().from(membershipApplications).orderBy(desc(membershipApplications.createdAt)),
      db.select().from(newsArticles).orderBy(desc(newsArticles.id)),
      db.select().from(galleryItems).orderBy(desc(galleryItems.year), desc(galleryItems.id)),
      db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)),
      db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.createdAt)),
    ]);

    const countMap = new Map<number, number>();
    for (const row of regCounts) {
      countMap.set(row.eventId, row.total);
    }

    return {
      banners: bannerRows,
      events: eventRows.map((ev) => ({
        ...ev,
        registrationCount: countMap.get(ev.id) ?? 0,
      })),
      members: memberRows,
      applications: appRows,
      news: newsRows,
      gallery: galleryRows,
      messages: messageRows,
      subscribers: subscriberRows,
    };
  } catch (error) {
    throw wrapDbError('Failed to load admin overview', error);
  }
}
