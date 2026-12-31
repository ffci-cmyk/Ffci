import React, { useMemo, useState } from 'react';
import { Calendar, Check, MapPin, Users, X } from 'lucide-react';
import { EditorialPlate } from '../components/EditorialPlate';
import { SpamShieldField } from '../components/SpamShieldField';
import type { EventRecord } from '../types';

interface EventsPageProps {
  events: EventRecord[];
  onRefresh: () => Promise<void>;
}

function makeChallenge() {
  return {
    a: 2 + Math.floor(Math.random() * 6),
    b: 1 + Math.floor(Math.random() * 5),
    loadedAt: Date.now(),
  };
}

export function EventsPage({ events, onRefresh }: EventsPageProps) {
  const [statusFilter, setStatusFilter] = useState<'upcoming' | 'past' | 'all'>('upcoming');
  const [selectedEvent, setSelectedEvent] = useState<EventRecord | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [attendeeRole, setAttendeeRole] = useState('Designer');
  const [honeypot, setHoneypot] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [challenge, setChallenge] = useState(makeChallenge);
  const [submitState, setSubmitState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  const filteredEvents = useMemo(() => {
    if (statusFilter === 'all') return events;
    return events.filter((ev) => ev.status === statusFilter);
  }, [events, statusFilter]);

  function openRegistration(ev: EventRecord) {
    setSelectedEvent(ev);
    setChallenge(makeChallenge());
    setChallengeAnswer('');
    setHoneypot('');
    setSubmitState('idle');
    setSubmitMessage('');
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedEvent) return;
    setSubmitState('submitting');
    setSubmitMessage('');
    try {
      const resp = await fetch(`/api/events/${selectedEvent.id}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          organization,
          attendeeRole,
          honeypot,
          challengeA: challenge.a,
          challengeB: challenge.b,
          challengeAnswer,
          formLoadedAt: challenge.loadedAt,
        }),
      });
      const data = (await resp.json()) as { message?: string; error?: string };
      if (!resp.ok) {
        setSubmitState('error');
        setSubmitMessage(data.error ?? 'Could not complete registration.');
        return;
      }
      setSubmitState('success');
      setSubmitMessage(data.message ?? 'Registration saved.');
      setFullName('');
      setEmail('');
      setPhone('');
      setOrganization('');
      setChallengeAnswer('');
      await onRefresh();
    } catch {
      setSubmitState('error');
      setSubmitMessage('Network error while submitting registration.');
    }
  }

  return (
    <div className="bg-white text-[#0A0A0A]">
      <section className="border-b border-[#E4E3DF] bg-[#F5F5F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-20">
          <p className="text-xs font-medium tracking-[0.16em] text-[#8F6F3D]">Calendar</p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-normal mt-3 text-balance">
            Events & Fashion Weeks
          </h1>
          <p className="text-base text-[#525252] mt-4 max-w-2xl leading-relaxed">
            Upcoming runway showcases, craft exhibitions, and educational symposiums alongside past
            council editions. Dates and venues below are clearly marked placeholders.
          </p>

          <div
            role="tablist"
            aria-label="Filter events by schedule status"
            className="inline-flex items-center gap-1 bg-white border border-[#E4E3DF] p-1 mt-8"
          >
            {(
              [
                { id: 'upcoming', label: 'Upcoming' },
                { id: 'past', label: 'Past Archive' },
                { id: 'all', label: 'All Events' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  statusFilter === tab.id
                    ? 'bg-[#0A0A0A] text-white'
                    : 'text-[#525252] hover:text-[#0A0A0A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-20">
        {filteredEvents.length === 0 ? (
          <div className="py-16 text-center border border-[#E4E3DF] bg-[#F5F5F3]">
            <p className="font-editorial text-2xl">No events in this category yet.</p>
            <p className="text-sm text-[#525252] mt-2">
              Check back soon or add entries via the FFCI Admin Portal.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E4E3DF] border-t border-b border-[#E4E3DF]">
            {filteredEvents.map((ev, idx) => (
              <article
                key={ev.id}
                className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
              >
                <div className="lg:col-span-4">
                  <EditorialPlate
                    label={ev.plateLabel}
                    tone={idx % 2 === 0 ? 'dark' : 'stone'}
                    aspect="landscape"
                    index={`0${idx + 1}`}
                    compact
                    className="h-full"
                  />
                </div>
                <div className="lg:col-span-8 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#525252]">
                      <span>{ev.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{ev.status}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ev.city}</span>
                    </div>
                    <h2 className="font-editorial text-3xl leading-tight">{ev.title}</h2>
                    <p className="text-sm text-[#525252] leading-relaxed max-w-2xl">{ev.summary}</p>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs text-[#525252]">
                      <div className="flex items-start gap-2">
                        <Calendar className="w-4 h-4 text-[#8F6F3D] shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <dt className="font-medium text-[#0A0A0A]">Date</dt>
                          <dd className="tabular-nums mt-0.5">{ev.dateLabel}</dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-[#8F6F3D] shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <dt className="font-medium text-[#0A0A0A]">Venue</dt>
                          <dd className="mt-0.5">{ev.venue}</dd>
                        </div>
                      </div>
                    </dl>
                    <p className="text-xs text-[#525252] pt-2 border-t border-[#F0EFEA] leading-relaxed">
                      <span className="font-medium text-[#0A0A0A]">Schedule: </span>
                      {ev.scheduleNotes}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-xs text-[#525252] tabular-nums">
                      <Users className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {ev.registrationCount ?? 0} registered · {ev.capacityLabel}
                      </span>
                    </div>
                    {ev.status === 'upcoming' ? (
                      <button
                        type="button"
                        onClick={() => openRegistration(ev)}
                        className="bg-[#0A0A0A] text-white text-xs font-medium px-6 py-3 hover:bg-[#8F6F3D] transition-colors cursor-pointer"
                      >
                        Register for Event
                      </button>
                    ) : (
                      <span className="text-xs text-[#737373]">Archived Edition</span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Registration Modal */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-reg-title"
        >
          <div className="bg-white w-full max-w-xl max-h-[90vh] overflow-y-auto border border-[#E4E3DF]">
            <div className="flex items-start justify-between gap-4 p-6 border-b border-[#E4E3DF]">
              <div>
                <p className="text-xs text-[#8F6F3D] font-medium">Event Registration</p>
                <h2 id="event-reg-title" className="font-editorial text-2xl mt-1">
                  {selectedEvent.title}
                </h2>
                <p className="text-xs text-[#525252] mt-1 tabular-nums">
                  {selectedEvent.dateLabel} · {selectedEvent.city}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                aria-label="Close registration form"
                className="p-2 text-[#525252] hover:text-[#0A0A0A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {submitState === 'success' ? (
                <div className="py-8 text-center space-y-4">
                  <div className="w-10 h-10 border border-[#8F6F3D] text-[#8F6F3D] inline-flex items-center justify-center">
                    <Check className="w-5 h-5" />
                  </div>
                  <h3 className="font-editorial text-2xl">Registration Received</h3>
                  <p className="text-sm text-[#525252] max-w-md mx-auto">{submitMessage}</p>
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(null)}
                    className="mt-2 bg-[#0A0A0A] text-white text-xs font-medium px-6 py-3 cursor-pointer"
                  >
                    Return to Calendar
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label htmlFor="reg-name" className="block text-xs font-medium text-[#0A0A0A] mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full border border-[#E4E3DF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="reg-email" className="block text-xs font-medium text-[#0A0A0A] mb-1.5">
                        Email Address
                      </label>
                      <input
                        id="reg-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full border border-[#E4E3DF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
                      />
                    </div>
                    <div>
                      <label htmlFor="reg-phone" className="block text-xs font-medium text-[#0A0A0A] mb-1.5">
                        Phone Number
                      </label>
                      <input
                        id="reg-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full border border-[#E4E3DF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="reg-org" className="block text-xs font-medium text-[#0A0A0A] mb-1.5">
                        Label / Organization (Optional)
                      </label>
                      <input
                        id="reg-org"
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        className="w-full border border-[#E4E3DF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
                      />
                    </div>
                    <div>
                      <label htmlFor="reg-role" className="block text-xs font-medium text-[#0A0A0A] mb-1.5">
                        Attendee Role
                      </label>
                      <select
                        id="reg-role"
                        value={attendeeRole}
                        onChange={(e) => setAttendeeRole(e.target.value)}
                        className="w-full border border-[#E4E3DF] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
                      >
                        {['Designer', 'Buyer', 'Press', 'Student', 'Guest', 'Partner'].map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <SpamShieldField
                    idPrefix="event-reg"
                    challengeA={challenge.a}
                    challengeB={challenge.b}
                    challengeAnswer={challengeAnswer}
                    onChallengeChange={setChallengeAnswer}
                    honeypot={honeypot}
                    onHoneypotChange={setHoneypot}
                  />

                  {submitState === 'error' && (
                    <p className="text-xs text-red-700" role="alert">
                      {submitMessage}
                    </p>
                  )}

                  <div className="pt-3 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedEvent(null)}
                      className="px-5 py-2.5 text-xs font-medium text-[#525252] hover:text-[#0A0A0A] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitState === 'submitting'}
                      className="bg-[#0A0A0A] text-white text-xs font-medium px-6 py-3 hover:bg-[#8F6F3D] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {submitState === 'submitting' ? 'Submitting...' : 'Submit Registration'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
