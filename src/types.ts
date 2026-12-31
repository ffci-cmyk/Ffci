export interface BannerRecord {
  id: number;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  plateLabel: string;
  mediaType: string;
  theme: string;
  sortOrder: number;
  active: boolean;
}

export interface EventRecord {
  id: number;
  slug: string;
  title: string;
  category: string;
  status: string;
  dateLabel: string;
  venue: string;
  city: string;
  summary: string;
  scheduleNotes: string;
  plateLabel: string;
  capacityLabel: string;
  featured: boolean;
  registrationCount?: number;
}

export interface MemberRecord {
  id: number;
  slug: string;
  name: string;
  labelName: string;
  city: string;
  category: string;
  specialty: string;
  bio: string;
  collectionsNote: string;
  websiteUrl: string;
  instagramHandle: string;
  plateLabel: string;
  featured: boolean;
  status: string;
}

export interface NewsArticleRecord {
  id: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  body: string;
  authorName: string;
  publishedLabel: string;
  readTimeLabel: string;
  plateLabel: string;
  featured: boolean;
}

export interface GalleryItemRecord {
  id: number;
  title: string;
  mediaType: string;
  year: string;
  eventName: string;
  caption: string;
  plateLabel: string;
  creditLabel: string;
}

export interface MembershipApplicationRecord {
  id: number;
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
  razorpayPaymentId: string;
  reviewStatus: string;
  createdAt: string;
}

export interface ContactMessageRecord {
  id: number;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface NewsletterSubscriberRecord {
  id: number;
  email: string;
  createdAt: string;
}

export interface AdminUserInfo {
  uid: string;
  email: string;
  displayName: string;
  isAdmin: boolean;
}

export interface BootstrapPayload {
  banners: BannerRecord[];
  events: EventRecord[];
  members: MemberRecord[];
  news: NewsArticleRecord[];
  gallery: GalleryItemRecord[];
  razorpayConfigured: boolean;
}
