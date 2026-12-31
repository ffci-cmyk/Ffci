export interface MembershipTierSpec {
  id: 'designer' | 'student' | 'institute' | 'brand';
  label: string;
  feeLabel: string;
  placeholderAmountInr: number;
  summary: string;
  eligibility: string[];
  benefits: string[];
}

export const MEMBERSHIP_TIERS: MembershipTierSpec[] = [
  {
    id: 'designer',
    label: 'Designer',
    feeLabel: '[₹XX,XXX / Year — Designer Fee Placeholder]',
    placeholderAmountInr: 15000,
    summary:
      'For independent fashion designers, couture ateliers, and emerging ready-to-wear labels seeking council representation.',
    eligibility: [
      '[Eligibility Criterion 01: Minimum years of independent practice placeholder]',
      '[Eligibility Criterion 02: Commercial or editorial portfolio submission]',
      '[Eligibility Criterion 03: Two peer or institutional references placeholder]',
    ],
    benefits: [
      'Featured listing in the searchable FFCI Designers Directory',
      'Priority submission window for official fashion weeks and showcases',
      'Access to buyer roundtables, craft cluster introductions, and press briefs',
      'Eligibility for council sustainability and export mentorship programs',
    ],
  },
  {
    id: 'student',
    label: 'Student',
    feeLabel: '[₹X,XXX / Year — Student Fee Placeholder]',
    placeholderAmountInr: 2500,
    summary:
      'For currently enrolled undergraduate and postgraduate fashion, textile, and accessory design students.',
    eligibility: [
      '[Eligibility Criterion 01: Valid enrolment letter from a recognized institute]',
      '[Eligibility Criterion 02: Current academic year documentation placeholder]',
      '[Eligibility Criterion 03: Sample design lookbook or concept deck]',
    ],
    benefits: [
      'Entry to FFCI Young Talent mentorship reviews and portfolio clinics',
      'Discounted registration for seminars, exhibitions, and symposiums',
      'Consideration for annual graduate showcase platforms',
      'Access to council newsletters, craft archives, and internship notices',
    ],
  },
  {
    id: 'institute',
    label: 'Institute',
    feeLabel: '[₹XX,XXX / Year — Institute Fee Placeholder]',
    placeholderAmountInr: 45000,
    summary:
      'For accredited design schools, textile colleges, and research academies partnering with the Indian fashion ecosystem.',
    eligibility: [
      '[Eligibility Criterion 01: Accreditation and institutional charter placeholder]',
      '[Eligibility Criterion 02: Active fashion, textile, or apparel program]',
      '[Eligibility Criterion 03: Designated faculty liaison officer]',
    ],
    benefits: [
      'Institutional profile inside the FFCI education network',
      'Co-hosting opportunities for workshops, lectures, and curriculum dialogues',
      'Dedicated student nomination slots for emerging designer fellowships',
      'Quarterly industry outlook briefings for faculty leadership',
    ],
  },
  {
    id: 'brand',
    label: 'Brand',
    feeLabel: '[₹X,XX,XXX / Year — Brand Fee Placeholder]',
    placeholderAmountInr: 75000,
    summary:
      'For established apparel houses, retail groups, textile mills, and fashion enterprises supporting industry growth.',
    eligibility: [
      '[Eligibility Criterion 01: Registered Indian or international business entity]',
      '[Eligibility Criterion 02: Commitment to council ethics and craft standards]',
      '[Eligibility Criterion 03: Annual corporate profile submission]',
    ],
    benefits: [
      'Corporate brand listing and partnership visibility across council channels',
      'Advisory participation in sustainability and manufacturing working groups',
      'Curated showroom access and invitations to flagship council events',
      'Collaboration pathways with independent designers and craft collectives',
    ],
  },
];

export function getMembershipTier(id: string): MembershipTierSpec | undefined {
  return MEMBERSHIP_TIERS.find((tier) => tier.id === id);
}

export function sanitizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) {
    return trimmed.startsWith('//') ? '' : trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export interface SpamCheckInput {
  honeypot?: string;
  challengeA: number;
  challengeB: number;
  challengeAnswer: string;
  formLoadedAt: number;
  now?: number;
}

export function verifySpamCheck(input: SpamCheckInput): { ok: boolean; reason?: string } {
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return { ok: false, reason: 'Submission rejected by spam protection.' };
  }
  const now = input.now ?? Date.now();
  if (!Number.isFinite(input.formLoadedAt) || now - input.formLoadedAt < 1200) {
    return { ok: false, reason: 'Please take a moment to review the form before submitting.' };
  }
  const expected = Number(input.challengeA) + Number(input.challengeB);
  const actual = Number(String(input.challengeAnswer ?? '').trim());
  if (!Number.isFinite(actual) || actual !== expected) {
    return { ok: false, reason: 'Incorrect verification answer. Please try again.' };
  }
  return { ok: true };
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export interface FilterableMember {
  name: string;
  labelName: string;
  city: string;
  category: string;
  specialty: string;
}

export function filterMembers<T extends FilterableMember>(
  items: T[],
  query: string,
  city: string,
  category: string,
): T[] {
  const q = query.trim().toLowerCase();
  const c = city.trim().toLowerCase();
  const cat = category.trim().toLowerCase();

  return items.filter((item) => {
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.labelName.toLowerCase().includes(q) ||
      item.specialty.toLowerCase().includes(q) ||
      item.city.toLowerCase().includes(q);
    const matchesCity = !c || c === 'all' || item.city.toLowerCase() === c;
    const matchesCategory = !cat || cat === 'all' || item.category.toLowerCase() === cat;
    return matchesQuery && matchesCity && matchesCategory;
  });
}

export interface FilterableArticle {
  title: string;
  excerpt: string;
  category: string;
  authorName: string;
}

export function filterArticles<T extends FilterableArticle>(
  items: T[],
  query: string,
  category: string,
): T[] {
  const q = query.trim().toLowerCase();
  const cat = category.trim().toLowerCase();

  return items.filter((item) => {
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.excerpt.toLowerCase().includes(q) ||
      item.authorName.toLowerCase().includes(q);
    const matchesCategory = !cat || cat === 'all' || item.category.toLowerCase() === cat;
    return matchesQuery && matchesCategory;
  });
}

export interface FilterableGalleryItem {
  mediaType: string;
  year: string;
  eventName: string;
}

export function filterGalleryItems<T extends FilterableGalleryItem>(
  items: T[],
  mediaType: string,
  year: string,
  eventName: string,
): T[] {
  const typeNorm = mediaType.trim().toLowerCase();
  const yearNorm = year.trim();
  const eventNorm = eventName.trim().toLowerCase();

  return items.filter((item) => {
    const matchesType = !typeNorm || typeNorm === 'all' || item.mediaType.toLowerCase() === typeNorm;
    const matchesYear = !yearNorm || yearNorm === 'All' || item.year === yearNorm;
    const matchesEvent =
      !eventNorm || eventNorm === 'all' || item.eventName.toLowerCase() === eventNorm;
    return matchesType && matchesYear && matchesEvent;
  });
}

export function generateApplicationRef(seqSeed: number): string {
  const year = new Date().getFullYear();
  const num = String(Math.max(1, seqSeed)).padStart(4, '0');
  return `FFCI-${year}-${num}`;
}
