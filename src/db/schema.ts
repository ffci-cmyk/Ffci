import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  role: text('role').notNull().default('viewer'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const banners = pgTable('banners', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull(),
  ctaLabel: text('cta_label').notNull(),
  ctaHref: text('cta_href').notNull(),
  plateLabel: text('plate_label').notNull(),
  mediaType: text('media_type').notNull().default('editorial-slide'),
  theme: text('theme').notNull().default('dark'),
  sortOrder: integer('sort_order').notNull().default(0),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const events = pgTable('events', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  status: text('status').notNull().default('upcoming'),
  dateLabel: text('date_label').notNull(),
  venue: text('venue').notNull(),
  city: text('city').notNull(),
  summary: text('summary').notNull(),
  scheduleNotes: text('schedule_notes').notNull(),
  plateLabel: text('plate_label').notNull(),
  capacityLabel: text('capacity_label').notNull().default('[Capacity TBD]'),
  featured: boolean('featured').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const eventRegistrations = pgTable('event_registrations', {
  id: serial('id').primaryKey(),
  eventId: integer('event_id')
    .references(() => events.id, { onDelete: 'cascade' })
    .notNull(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  organization: text('organization').notNull().default(''),
  attendeeRole: text('attendee_role').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const members = pgTable('members', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  labelName: text('label_name').notNull(),
  city: text('city').notNull(),
  category: text('category').notNull(),
  specialty: text('specialty').notNull(),
  bio: text('bio').notNull(),
  collectionsNote: text('collections_note').notNull(),
  websiteUrl: text('website_url').notNull().default(''),
  instagramHandle: text('instagram_handle').notNull().default(''),
  plateLabel: text('plate_label').notNull(),
  featured: boolean('featured').notNull().default(false),
  status: text('status').notNull().default('active'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const membershipApplications = pgTable('membership_applications', {
  id: serial('id').primaryKey(),
  referenceCode: text('reference_code').notNull().unique(),
  category: text('category').notNull(),
  applicantName: text('applicant_name').notNull(),
  brandOrInstitute: text('brand_or_institute').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  city: text('city').notNull(),
  portfolioUrl: text('portfolio_url').notNull().default(''),
  statement: text('statement').notNull(),
  feeLabel: text('fee_label').notNull(),
  amountInr: integer('amount_inr').notNull(),
  paymentStatus: text('payment_status').notNull().default('pending_configuration'),
  razorpayOrderId: text('razorpay_order_id').notNull().default(''),
  razorpayPaymentId: text('razorpay_payment_id').notNull().default(''),
  reviewStatus: text('review_status').notNull().default('submitted'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const newsArticles = pgTable('news_articles', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  excerpt: text('excerpt').notNull(),
  body: text('body').notNull(),
  authorName: text('author_name').notNull(),
  publishedLabel: text('published_label').notNull(),
  readTimeLabel: text('read_time_label').notNull(),
  plateLabel: text('plate_label').notNull(),
  featured: boolean('featured').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const galleryItems = pgTable('gallery_items', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  mediaType: text('media_type').notNull().default('photo'),
  year: text('year').notNull(),
  eventName: text('event_name').notNull(),
  caption: text('caption').notNull(),
  plateLabel: text('plate_label').notNull(),
  creditLabel: text('credit_label').notNull().default('[Photographer Credit Placeholder]'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('new'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
