import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { LogOut, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase';
import { formatInr } from '../utils/validation';
import type {
  AdminUserInfo,
  BannerRecord,
  ContactMessageRecord,
  EventRecord,
  GalleryItemRecord,
  MemberRecord,
  MembershipApplicationRecord,
  NewsArticleRecord,
  NewsletterSubscriberRecord,
} from '../types';

interface AdminPageProps {
  onSiteDataChanged: () => Promise<void>;
}

type AdminTab = 'events' | 'members' | 'applications' | 'news' | 'gallery' | 'banners' | 'inbox';

interface AdminOverview {
  banners: BannerRecord[];
  events: EventRecord[];
  members: MemberRecord[];
  applications: MembershipApplicationRecord[];
  news: NewsArticleRecord[];
  gallery: GalleryItemRecord[];
  messages: ContactMessageRecord[];
  subscribers: NewsletterSubscriberRecord[];
  razorpayConfigured: boolean;
}

export function AdminPage({ onSiteDataChanged }: AdminPageProps) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminUser, setAdminUser] = useState<AdminUserInfo | null>(null);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [notice, setNotice] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('events');

  // New Event form
  const [evTitle, setEvTitle] = useState('');
  const [evCategory, setEvCategory] = useState('Fashion Week');
  const [evStatus, setEvStatus] = useState<'upcoming' | 'past'>('upcoming');
  const [evDateLabel, setEvDateLabel] = useState('');
  const [evVenue, setEvVenue] = useState('');
  const [evCity, setEvCity] = useState('');
  const [evSummary, setEvSummary] = useState('');
  const [evSchedule, setEvSchedule] = useState('');

  // New Member form
  const [memName, setMemName] = useState('');
  const [memLabel, setMemLabel] = useState('');
  const [memCity, setMemCity] = useState('');
  const [memCategory, setMemCategory] = useState<'Designer' | 'Student' | 'Institute' | 'Brand'>('Designer');
  const [memSpecialty, setMemSpecialty] = useState('');
  const [memBio, setMemBio] = useState('');

  // New News form
  const [newsTitle, setNewsTitle] = useState('');
  const [newsCategory, setNewsCategory] = useState('Announcements');
  const [newsAuthor, setNewsAuthor] = useState('[Editorial Desk Placeholder]');
  const [newsDate, setNewsDate] = useState('[DD Month YYYY]');
  const [newsExcerpt, setNewsExcerpt] = useState('');
  const [newsBody, setNewsBody] = useState('');

  // New Gallery form
  const [galTitle, setGalTitle] = useState('');
  const [galType, setGalType] = useState<'photo' | 'video'>('photo');
  const [galYear, setGalYear] = useState('2026');
  const [galEvent, setGalEvent] = useState('');
  const [galCaption, setGalCaption] = useState('');

  // New Banner form
  const [banTitle, setBanTitle] = useState('');
  const [banSubtitle, setBanSubtitle] = useState('');
  const [banCtaLabel, setBanCtaLabel] = useState('Explore Events');
  const [banCtaHref, setBanCtaHref] = useState('/events');
  const [banTheme, setBanTheme] = useState<'dark' | 'light'>('dark');

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const meResp = await authFetch('/api/auth/me');
      if (!meResp.ok) {
        const body = (await meResp.json()) as { error?: string };
        setErrorMsg(body.error ?? 'Could not verify account.');
        setAdminUser(null);
        setOverview(null);
        return;
      }
      const meData = (await meResp.json()) as { user: AdminUserInfo };
      setAdminUser(meData.user);
      if (!meData.user.isAdmin) {
        setOverview(null);
        return;
      }

      const ovResp = await authFetch('/api/admin/overview');
      if (!ovResp.ok) {
        const body = (await ovResp.json()) as { error?: string };
        setErrorMsg(body.error ?? 'Failed to load admin overview.');
        return;
      }
      const ovData = (await ovResp.json()) as AdminOverview;
      setOverview(ovData);
    } catch {
      setErrorMsg('Unable to communicate with the FFCI admin API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        void loadAdminData();
      } else {
        setAdminUser(null);
        setOverview(null);
      }
    });
    return () => unsub();
  }, [loadAdminData]);

  async function handleSignIn() {
    setErrorMsg('');
    try {
      await signInWithGoogle();
    } catch {
      setErrorMsg('Sign-in was cancelled or blocked. Please allow popups and try again.');
    }
  }

  async function handleSignOut() {
    await logOut();
    setNotice('');
    setErrorMsg('');
  }

  async function adminAction(
    url: string,
    options: RequestInit,
    successMessage: string,
    onDone?: () => void,
  ) {
    setErrorMsg('');
    setNotice('');
    try {
      const resp = await authFetch(url, options);
      const body = (await resp.json()) as { error?: string };
      if (!resp.ok) {
        setErrorMsg(body.error ?? 'Action failed.');
        return;
      }
      setNotice(successMessage);
      onDone?.();
      await loadAdminData();
      await onSiteDataChanged();
    } catch {
      setErrorMsg('Network error while saving changes.');
    }
  }

  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center text-sm text-[#525252]">
        Checking authentication state...
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="bg-white text-[#0A0A0A] min-h-[70vh] flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full border border-[#E4E3DF] p-8 md:p-10 space-y-6 text-center">
          <div className="w-12 h-12 border border-[#B08D57] text-[#8F6F3D] inline-flex items-center justify-center mx-auto">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-[0.16em] text-[#8F6F3D]">Restricted Access</p>
            <h1 className="font-editorial text-4xl font-normal">FFCI Admin Portal</h1>
            <p className="text-sm text-[#525252] leading-relaxed">
              Sign in with your authorized council Google account to manage events, members,
              applications, journal articles, gallery archives, and homepage banners.
            </p>
          </div>
          {errorMsg && (
            <p className="text-xs text-red-700" role="alert">
              {errorMsg}
            </p>
          )}
          <button
            type="button"
            onClick={handleSignIn}
            className="w-full bg-[#0A0A0A] text-white text-xs font-medium tracking-[0.06em] py-3.5 px-6 hover:bg-[#8F6F3D] transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  if (adminUser && !adminUser.isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="font-editorial text-3xl">Access Restricted</h1>
        <p className="text-sm text-[#525252] leading-relaxed">
          Signed in as <span className="font-medium text-[#0A0A0A]">{adminUser.email}</span>, which
          is not listed as an authorized FFCI administrator. Contact the council owner or add this
          email to <code className="text-xs bg-[#F5F5F3] px-1.5 py-0.5">ADMIN_ALLOWED_EMAILS</code>.
        </p>
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 border border-[#0A0A0A] px-5 py-2.5 text-xs font-medium cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          Sign Out
        </button>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; count?: number }[] = [
    { id: 'events', label: 'Events', count: overview?.events.length },
    { id: 'members', label: 'Members', count: overview?.members.length },
    { id: 'applications', label: 'Applications', count: overview?.applications.length },
    { id: 'news', label: 'News', count: overview?.news.length },
    { id: 'gallery', label: 'Gallery', count: overview?.gallery.length },
    { id: 'banners', label: 'Banners', count: overview?.banners.length },
    { id: 'inbox', label: 'Inbox', count: overview ? overview.messages.length + overview.subscribers.length : undefined },
  ];

  return (
    <div className="bg-white text-[#0A0A0A] min-h-[75vh]">
      <section className="border-b border-[#E4E3DF] bg-[#F5F5F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-[#8F6F3D]">Administration</p>
            <h1 className="font-editorial text-4xl font-normal mt-1">FFCI Content & Records</h1>
            <p className="text-xs text-[#525252] mt-1">
              Signed in as {adminUser?.email ?? firebaseUser.email}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 border border-[#0A0A0A] bg-white px-4 py-2 text-xs font-medium hover:bg-[#0A0A0A] hover:text-white transition-colors cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 overflow-x-auto">
          <div className="flex items-center gap-1" role="tablist" aria-label="Admin sections">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setNotice('');
                  setErrorMsg('');
                }}
                className={`px-4 py-3 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer tabular-nums ${
                  activeTab === tab.id
                    ? 'border-[#0A0A0A] text-[#0A0A0A]'
                    : 'border-transparent text-[#525252] hover:text-[#0A0A0A]'
                }`}
              >
                {tab.label}
                {typeof tab.count === 'number' ? ` (${tab.count})` : ''}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-6">
        {errorMsg && (
          <p className="text-xs text-red-700 border border-red-200 bg-red-50 px-4 py-3" role="alert">
            {errorMsg}
          </p>
        )}
        {notice && (
          <p className="text-xs text-[#6B532B] border border-[#B08D57]/40 bg-[#F5F5F3] px-4 py-3" role="status">
            {notice}
          </p>
        )}
        {loading && !overview && (
          <p className="text-sm text-[#525252]">Loading council records...</p>
        )}

        {/* EVENTS TAB */}
        {overview && activeTab === 'events' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <form
              className="lg:col-span-5 border border-[#E4E3DF] p-6 space-y-4 h-fit"
              onSubmit={(e) => {
                e.preventDefault();
                void adminAction(
                  '/api/admin/events',
                  {
                    method: 'POST',
                    body: JSON.stringify({
                      title: evTitle,
                      category: evCategory,
                      status: evStatus,
                      dateLabel: evDateLabel,
                      venue: evVenue,
                      city: evCity,
                      summary: evSummary,
                      scheduleNotes: evSchedule,
                    }),
                  },
                  'Event created.',
                  () => {
                    setEvTitle('');
                    setEvDateLabel('');
                    setEvVenue('');
                    setEvCity('');
                    setEvSummary('');
                    setEvSchedule('');
                  },
                );
              }}
            >
              <h2 className="font-editorial text-2xl">Add Event</h2>
              <input required placeholder="Event Title" value={evTitle} onChange={(e) => setEvTitle(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Category" value={evCategory} onChange={(e) => setEvCategory(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
                <select value={evStatus} onChange={(e) => setEvStatus(e.target.value as 'upcoming' | 'past')} className="w-full border border-[#E4E3DF] bg-white px-3 py-2 text-sm">
                  <option value="upcoming">Upcoming</option>
                  <option value="past">Past</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Date Label" value={evDateLabel} onChange={(e) => setEvDateLabel(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
                <input required placeholder="City" value={evCity} onChange={(e) => setEvCity(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              </div>
              <input required placeholder="Venue" value={evVenue} onChange={(e) => setEvVenue(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              <textarea required minLength={10} rows={2} placeholder="Short Summary" value={evSummary} onChange={(e) => setEvSummary(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              <textarea required minLength={5} rows={2} placeholder="Schedule Notes" value={evSchedule} onChange={(e) => setEvSchedule(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              <button type="submit" className="inline-flex items-center gap-2 bg-[#0A0A0A] text-white text-xs font-medium px-5 py-2.5 cursor-pointer">
                <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Publish Event
              </button>
            </form>

            <div className="lg:col-span-7 divide-y divide-[#E4E3DF] border-t border-b border-[#E4E3DF]">
              {overview.events.map((ev) => (
                <div key={ev.id} className="py-4 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-[#525252] tabular-nums">
                      {ev.category} · {ev.status} · {ev.city} · {ev.registrationCount ?? 0} registered
                    </p>
                    <h3 className="font-editorial text-xl">{ev.title}</h3>
                    <p className="text-xs text-[#525252] tabular-nums">{ev.dateLabel} — {ev.venue}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete event ${ev.title}`}
                    onClick={() => void adminAction(`/api/admin/events/${ev.id}`, { method: 'DELETE' }, 'Event deleted.')}
                    className="p-2 text-[#525252] hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MEMBERS TAB */}
        {overview && activeTab === 'members' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <form
              className="lg:col-span-5 border border-[#E4E3DF] p-6 space-y-4 h-fit"
              onSubmit={(e) => {
                e.preventDefault();
                void adminAction(
                  '/api/admin/members',
                  {
                    method: 'POST',
                    body: JSON.stringify({
                      name: memName,
                      labelName: memLabel,
                      city: memCity,
                      category: memCategory,
                      specialty: memSpecialty,
                      bio: memBio,
                      featured: true,
                    }),
                  },
                  'Member added to directory.',
                  () => {
                    setMemName('');
                    setMemLabel('');
                    setMemCity('');
                    setMemSpecialty('');
                    setMemBio('');
                  },
                );
              }}
            >
              <h2 className="font-editorial text-2xl">Add Member</h2>
              <input required placeholder="Name" value={memName} onChange={(e) => setMemName(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              <input required placeholder="Atelier / Label / Institute" value={memLabel} onChange={(e) => setMemLabel(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="City" value={memCity} onChange={(e) => setMemCity(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
                <select value={memCategory} onChange={(e) => setMemCategory(e.target.value as 'Designer' | 'Student' | 'Institute' | 'Brand')} className="w-full border border-[#E4E3DF] bg-white px-3 py-2 text-sm">
                  {['Designer', 'Student', 'Institute', 'Brand'].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <input required placeholder="Specialty / Discipline" value={memSpecialty} onChange={(e) => setMemSpecialty(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              <textarea required minLength={10} rows={3} placeholder="Short Biography" value={memBio} onChange={(e) => setMemBio(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              <button type="submit" className="inline-flex items-center gap-2 bg-[#0A0A0A] text-white text-xs font-medium px-5 py-2.5 cursor-pointer">
                <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Add to Directory
              </button>
            </form>

            <div className="lg:col-span-7 divide-y divide-[#E4E3DF] border-t border-b border-[#E4E3DF]">
              {overview.members.map((m) => (
                <div key={m.id} className="py-4 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-[#525252]">{m.category} · {m.city}</p>
                    <h3 className="font-editorial text-xl">{m.name}</h3>
                    <p className="text-xs text-[#525252]">{m.labelName} — {m.specialty}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete member ${m.name}`}
                    onClick={() => void adminAction(`/api/admin/members/${m.id}`, { method: 'DELETE' }, 'Member removed.')}
                    className="p-2 text-[#525252] hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* APPLICATIONS TAB */}
        {overview && activeTab === 'applications' && (
          <div className="space-y-4">
            <p className="text-xs text-[#525252]">
              Razorpay live checkout: {overview.razorpayConfigured ? 'Configured' : 'Not configured yet (set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Settings → Secrets)'}
            </p>
            {overview.applications.length === 0 ? (
              <p className="py-12 text-center border border-[#E4E3DF] text-sm text-[#525252]">
                No membership applications submitted yet.
              </p>
            ) : (
              <div className="overflow-x-auto border border-[#E4E3DF]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5F5F3] border-b border-[#E4E3DF] text-[#525252]">
                    <tr>
                      <th className="py-3 px-4 font-medium">Reference</th>
                      <th className="py-3 px-4 font-medium">Applicant</th>
                      <th className="py-3 px-4 font-medium">Category</th>
                      <th className="py-3 px-4 font-medium">Fee</th>
                      <th className="py-3 px-4 font-medium">Payment</th>
                      <th className="py-3 px-4 font-medium">Review Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E3DF]">
                    {overview.applications.map((app) => (
                      <tr key={app.id}>
                        <td className="py-3 px-4 font-medium tabular-nums">{app.referenceCode}</td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#0A0A0A]">{app.applicantName}</div>
                          <div className="text-[#525252]">{app.brandOrInstitute} · {app.city}</div>
                          <div className="text-[#737373]">{app.email}</div>
                        </td>
                        <td className="py-3 px-4">{app.category}</td>
                        <td className="py-3 px-4 tabular-nums">{formatInr(app.amountInr)}</td>
                        <td className="py-3 px-4 capitalize">{app.paymentStatus.replace(/_/g, ' ')}</td>
                        <td className="py-3 px-4">
                          <select
                            aria-label={`Review status for ${app.referenceCode}`}
                            value={app.reviewStatus}
                            onChange={(e) =>
                              void adminAction(
                                `/api/admin/applications/${app.id}`,
                                {
                                  method: 'PATCH',
                                  body: JSON.stringify({ reviewStatus: e.target.value }),
                                },
                                `Updated status for ${app.referenceCode}.`,
                              )
                            }
                            className="border border-[#E4E3DF] bg-white px-2.5 py-1.5 text-xs"
                          >
                            <option value="submitted">Submitted</option>
                            <option value="under_review">Under Review</option>
                            <option value="approved">Approved</option>
                            <option value="declined">Declined</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* NEWS TAB */}
        {overview && activeTab === 'news' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <form
              className="lg:col-span-5 border border-[#E4E3DF] p-6 space-y-4 h-fit"
              onSubmit={(e) => {
                e.preventDefault();
                void adminAction(
                  '/api/admin/news',
                  {
                    method: 'POST',
                    body: JSON.stringify({
                      title: newsTitle,
                      category: newsCategory,
                      authorName: newsAuthor,
                      publishedLabel: newsDate,
                      excerpt: newsExcerpt,
                      body: newsBody,
                    }),
                  },
                  'Article published.',
                  () => {
                    setNewsTitle('');
                    setNewsExcerpt('');
                    setNewsBody('');
                  },
                );
              }}
            >
              <h2 className="font-editorial text-2xl">Publish Article</h2>
              <input required placeholder="Headline" value={newsTitle} onChange={(e) => setNewsTitle(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Category" value={newsCategory} onChange={(e) => setNewsCategory(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
                <input required placeholder="Date Label" value={newsDate} onChange={(e) => setNewsDate(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              </div>
              <input required placeholder="Author" value={newsAuthor} onChange={(e) => setNewsAuthor(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              <textarea required minLength={10} rows={2} placeholder="Excerpt" value={newsExcerpt} onChange={(e) => setNewsExcerpt(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              <textarea required minLength={20} rows={5} placeholder="Article body paragraphs..." value={newsBody} onChange={(e) => setNewsBody(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              <button type="submit" className="inline-flex items-center gap-2 bg-[#0A0A0A] text-white text-xs font-medium px-5 py-2.5 cursor-pointer">
                <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Publish Article
              </button>
            </form>

            <div className="lg:col-span-7 divide-y divide-[#E4E3DF] border-t border-b border-[#E4E3DF]">
              {overview.news.map((item) => (
                <div key={item.id} className="py-4 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-[#525252] tabular-nums">
                      {item.category} · {item.publishedLabel}
                    </p>
                    <h3 className="font-editorial text-xl">{item.title}</h3>
                    <p className="text-xs text-[#525252]">{item.authorName}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete article ${item.title}`}
                    onClick={() => void adminAction(`/api/admin/news/${item.id}`, { method: 'DELETE' }, 'Article deleted.')}
                    className="p-2 text-[#525252] hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GALLERY TAB */}
        {overview && activeTab === 'gallery' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <form
              className="lg:col-span-5 border border-[#E4E3DF] p-6 space-y-4 h-fit"
              onSubmit={(e) => {
                e.preventDefault();
                void adminAction(
                  '/api/admin/gallery',
                  {
                    method: 'POST',
                    body: JSON.stringify({
                      title: galTitle,
                      mediaType: galType,
                      year: galYear,
                      eventName: galEvent,
                      caption: galCaption,
                    }),
                  },
                  'Gallery item added.',
                  () => {
                    setGalTitle('');
                    setGalEvent('');
                    setGalCaption('');
                  },
                );
              }}
            >
              <h2 className="font-editorial text-2xl">Add Archive Entry</h2>
              <input required placeholder="Title" value={galTitle} onChange={(e) => setGalTitle(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <select value={galType} onChange={(e) => setGalType(e.target.value as 'photo' | 'video')} className="w-full border border-[#E4E3DF] bg-white px-3 py-2 text-sm">
                  <option value="photo">Photo</option>
                  <option value="video">Video</option>
                </select>
                <input required pattern="\d{4}" placeholder="Year (e.g. 2026)" value={galYear} onChange={(e) => setGalYear(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm tabular-nums" />
              </div>
              <input required placeholder="Event Name" value={galEvent} onChange={(e) => setGalEvent(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              <textarea required minLength={5} rows={2} placeholder="Caption" value={galCaption} onChange={(e) => setGalCaption(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              <button type="submit" className="inline-flex items-center gap-2 bg-[#0A0A0A] text-white text-xs font-medium px-5 py-2.5 cursor-pointer">
                <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Add Entry
              </button>
            </form>

            <div className="lg:col-span-7 divide-y divide-[#E4E3DF] border-t border-b border-[#E4E3DF]">
              {overview.gallery.map((g) => (
                <div key={g.id} className="py-4 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-[#525252] tabular-nums capitalize">
                      {g.mediaType} · {g.year}
                    </p>
                    <h3 className="font-editorial text-xl">{g.title}</h3>
                    <p className="text-xs text-[#525252]">{g.eventName}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete gallery item ${g.title}`}
                    onClick={() => void adminAction(`/api/admin/gallery/${g.id}`, { method: 'DELETE' }, 'Gallery entry deleted.')}
                    className="p-2 text-[#525252] hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BANNERS TAB */}
        {overview && activeTab === 'banners' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <form
              className="lg:col-span-5 border border-[#E4E3DF] p-6 space-y-4 h-fit"
              onSubmit={(e) => {
                e.preventDefault();
                void adminAction(
                  '/api/admin/banners',
                  {
                    method: 'POST',
                    body: JSON.stringify({
                      title: banTitle,
                      subtitle: banSubtitle,
                      ctaLabel: banCtaLabel,
                      ctaHref: banCtaHref,
                      theme: banTheme,
                      active: true,
                    }),
                  },
                  'Homepage banner added.',
                  () => {
                    setBanTitle('');
                    setBanSubtitle('');
                  },
                );
              }}
            >
              <h2 className="font-editorial text-2xl">Add Hero Banner</h2>
              <input required placeholder="Headline" value={banTitle} onChange={(e) => setBanTitle(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              <textarea required minLength={5} rows={2} placeholder="Subtitle" value={banSubtitle} onChange={(e) => setBanSubtitle(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="CTA Label" value={banCtaLabel} onChange={(e) => setBanCtaLabel(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
                <input required placeholder="CTA Path (/events)" value={banCtaHref} onChange={(e) => setBanCtaHref(e.target.value)} className="w-full border border-[#E4E3DF] px-3 py-2 text-sm" />
              </div>
              <select value={banTheme} onChange={(e) => setBanTheme(e.target.value as 'dark' | 'light')} className="w-full border border-[#E4E3DF] bg-white px-3 py-2 text-sm">
                <option value="dark">Dark Editorial Slide</option>
                <option value="light">Light Editorial Slide</option>
              </select>
              <button type="submit" className="inline-flex items-center gap-2 bg-[#0A0A0A] text-white text-xs font-medium px-5 py-2.5 cursor-pointer">
                <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Create Banner
              </button>
            </form>

            <div className="lg:col-span-7 divide-y divide-[#E4E3DF] border-t border-b border-[#E4E3DF]">
              {overview.banners.map((b) => (
                <div key={b.id} className="py-4 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-[#525252] capitalize">
                      {b.theme} slide · {b.active ? 'Visible on Home' : 'Hidden'}
                    </p>
                    <h3 className="font-editorial text-xl">{b.title}</h3>
                    <p className="text-xs text-[#525252]">{b.ctaLabel} → {b.ctaHref}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        void adminAction(
                          `/api/admin/banners/${b.id}`,
                          { method: 'PATCH', body: JSON.stringify({ active: !b.active }) },
                          b.active ? 'Banner hidden.' : 'Banner activated.',
                        )
                      }
                      className="border border-[#E4E3DF] px-3 py-1.5 text-xs hover:border-[#0A0A0A] cursor-pointer"
                    >
                      {b.active ? 'Hide' : 'Show'}
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete banner ${b.title}`}
                      onClick={() => void adminAction(`/api/admin/banners/${b.id}`, { method: 'DELETE' }, 'Banner deleted.')}
                      className="p-2 text-[#525252] hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INBOX TAB */}
        {overview && activeTab === 'inbox' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-4">
              <h2 className="font-editorial text-2xl">Contact Messages</h2>
              {overview.messages.length === 0 ? (
                <p className="text-sm text-[#525252] py-8 border border-[#E4E3DF] text-center">
                  No contact messages yet.
                </p>
              ) : (
                <div className="divide-y divide-[#E4E3DF] border-t border-b border-[#E4E3DF]">
                  {overview.messages.map((msg) => (
                    <div key={msg.id} className="py-4 flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs text-[#525252]">
                          {msg.fullName} · {msg.email} · {msg.status}
                        </p>
                        <h3 className="text-sm font-semibold">{msg.subject}</h3>
                        <p className="text-sm text-[#525252]">{msg.message}</p>
                      </div>
                      {msg.status === 'new' && (
                        <button
                          type="button"
                          onClick={() =>
                            void adminAction(
                              `/api/admin/messages/${msg.id}`,
                              { method: 'PATCH', body: JSON.stringify({ status: 'reviewed' }) },
                              'Marked as reviewed.',
                            )
                          }
                          className="border border-[#0A0A0A] px-3 py-1.5 text-xs whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Mark Reviewed
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-4 space-y-4">
              <h2 className="font-editorial text-2xl">Newsletter Dispatch</h2>
              {overview.subscribers.length === 0 ? (
                <p className="text-sm text-[#525252] py-8 border border-[#E4E3DF] text-center">
                  No subscribers yet.
                </p>
              ) : (
                <ul className="divide-y divide-[#E4E3DF] border border-[#E4E3DF] text-xs">
                  {overview.subscribers.map((sub) => (
                    <li key={sub.id} className="py-2.5 px-3.5 text-[#0A0A0A]">
                      {sub.email}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
