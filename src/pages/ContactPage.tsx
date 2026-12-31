import React, { useState } from 'react';
import { Check, Mail, MapPin, Phone } from 'lucide-react';
import { SpamShieldField } from '../components/SpamShieldField';
import { EditorialPlate } from '../components/EditorialPlate';

function makeChallenge() {
  return {
    a: 2 + Math.floor(Math.random() * 6),
    b: 1 + Math.floor(Math.random() * 5),
    loadedAt: Date.now(),
  };
}

export function ContactPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [challenge, setChallenge] = useState(makeChallenge);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('submitting');
    setFeedback('');
    try {
      const resp = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          subject,
          message,
          honeypot,
          challengeA: challenge.a,
          challengeB: challenge.b,
          challengeAnswer,
          formLoadedAt: challenge.loadedAt,
        }),
      });
      const data = (await resp.json()) as { message?: string; error?: string };
      if (!resp.ok) {
        setStatus('error');
        setFeedback(data.error ?? 'Could not send message.');
        return;
      }
      setStatus('success');
      setFeedback(data.message ?? 'Message delivered to the FFCI secretariat.');
      setFullName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setChallengeAnswer('');
      setChallenge(makeChallenge());
    } catch {
      setStatus('error');
      setFeedback('Network error. Please try again shortly.');
    }
  }

  return (
    <div className="bg-white text-[#0A0A0A]">
      <section className="border-b border-[#E4E3DF] bg-[#F5F5F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-20">
          <p className="text-xs font-medium tracking-[0.16em] text-[#8F6F3D]">Secretariat</p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-normal mt-3">
            Contact FFCI
          </h1>
          <p className="text-base text-[#525252] mt-4 max-w-2xl leading-relaxed">
            Reach the council office for membership enquiries, press accreditation, partnerships,
            and event programming. Contact details below are placeholders.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Contact Details + Map Placeholder */}
          <div className="lg:col-span-5 space-y-10">
            <div className="space-y-6 divide-y divide-[#E4E3DF]">
              <div className="flex items-start gap-4 pb-6">
                <MapPin className="w-5 h-5 text-[#8F6F3D] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-editorial text-xl">Secretariat Address</h2>
                  <p className="text-sm text-[#525252] mt-1 leading-relaxed">
                    [Building Name & Street Placeholder]
                    <br />
                    [City, State, PIN Code — India]
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 py-6">
                <Mail className="w-5 h-5 text-[#8F6F3D] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-editorial text-xl">Email</h2>
                  <p className="text-sm text-[#525252] mt-1">[secretariat@ffci-placeholder.org]</p>
                  <p className="text-xs text-[#737373] mt-1">Press: [press@ffci-placeholder.org]</p>
                </div>
              </div>
              <div className="flex items-start gap-4 py-6">
                <Phone className="w-5 h-5 text-[#8F6F3D] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="font-editorial text-xl">Telephone</h2>
                  <p className="text-sm text-[#525252] mt-1 tabular-nums">[+91 XX XXXX XXXX]</p>
                  <p className="text-xs text-[#737373] mt-1">Office hours: [Mon–Fri, 10:00–18:00 IST]</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <EditorialPlate
                label="Map Location Placeholder — Secretariat Office"
                caption="Insert verified Google Maps embed or coordinates once the official office address is confirmed."
                tone="stone"
                aspect="landscape"
                compact
              />
              <p className="text-xs text-[#525252]">
                Social channels: [Instagram @handle_placeholder] · [LinkedIn placeholder] · [YouTube placeholder]
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 border border-[#E4E3DF] p-6 md:p-10 bg-white">
            <h2 className="font-editorial text-3xl font-normal mb-2">Send an Enquiry</h2>
            <p className="text-sm text-[#525252] mb-8">
              Messages are stored securely for the council secretariat to review inside the Admin
              Portal.
            </p>

            {status === 'success' ? (
              <div className="py-10 space-y-4 text-center">
                <div className="w-11 h-11 border border-[#8F6F3D] text-[#8F6F3D] inline-flex items-center justify-center">
                  <Check className="w-5 h-5" />
                </div>
                <h3 className="font-editorial text-2xl">Enquiry Sent</h3>
                <p className="text-sm text-[#525252]">{feedback}</p>
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="bg-[#0A0A0A] text-white text-xs font-medium px-6 py-3 cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="ct-name" className="block text-xs font-medium text-[#0A0A0A] mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="ct-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full border border-[#E4E3DF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
                    />
                  </div>
                  <div>
                    <label htmlFor="ct-email" className="block text-xs font-medium text-[#0A0A0A] mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="ct-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full border border-[#E4E3DF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="ct-subject" className="block text-xs font-medium text-[#0A0A0A] mb-1.5">
                    Subject
                  </label>
                  <input
                    id="ct-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full border border-[#E4E3DF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
                  />
                </div>
                <div>
                  <label htmlFor="ct-message" className="block text-xs font-medium text-[#0A0A0A] mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="ct-message"
                    required
                    minLength={10}
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full border border-[#E4E3DF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
                  />
                </div>

                <SpamShieldField
                  idPrefix="contact"
                  challengeA={challenge.a}
                  challengeB={challenge.b}
                  challengeAnswer={challengeAnswer}
                  onChallengeChange={setChallengeAnswer}
                  honeypot={honeypot}
                  onHoneypotChange={setHoneypot}
                />

                {status === 'error' && (
                  <p className="text-xs text-red-700" role="alert">
                    {feedback}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="bg-[#0A0A0A] text-white text-xs font-medium px-8 py-3.5 hover:bg-[#8F6F3D] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {status === 'submitting' ? 'Sending...' : 'Send Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
