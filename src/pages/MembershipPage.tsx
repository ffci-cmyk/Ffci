import React, { useState } from 'react';
import { Check, CreditCard } from 'lucide-react';
import { SpamShieldField } from '../components/SpamShieldField';
import { MEMBERSHIP_TIERS, formatInr } from '../utils/validation';

interface MembershipPageProps {
  razorpayConfigured: boolean;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function makeChallenge() {
  return {
    a: 2 + Math.floor(Math.random() * 6),
    b: 1 + Math.floor(Math.random() * 5),
    loadedAt: Date.now(),
  };
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function MembershipPage({ razorpayConfigured }: MembershipPageProps) {
  const [selectedTierId, setSelectedTierId] = useState<'designer' | 'student' | 'institute' | 'brand'>('designer');
  const [applicantName, setApplicantName] = useState('');
  const [brandOrInstitute, setBrandOrInstitute] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [statement, setStatement] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [challenge, setChallenge] = useState(makeChallenge);

  const [submitState, setSubmitState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [receipt, setReceipt] = useState<{
    referenceCode: string;
    category: string;
    feeLabel: string;
    paymentStatus: string;
  } | null>(null);

  const selectedTier =
    MEMBERSHIP_TIERS.find((t) => t.id === selectedTierId) ?? MEMBERSHIP_TIERS[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitState('submitting');
    setErrorMessage('');
    try {
      const resp = await fetch('/api/membership/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: selectedTierId,
          applicantName,
          brandOrInstitute,
          email,
          phone,
          city,
          portfolioUrl,
          statement,
          honeypot,
          challengeA: challenge.a,
          challengeB: challenge.b,
          challengeAnswer,
          formLoadedAt: challenge.loadedAt,
        }),
      });
      const data = (await resp.json()) as {
        error?: string;
        application?: {
          referenceCode: string;
          category: string;
          feeLabel: string;
          amountInr: number;
          paymentStatus: string;
        };
        razorpay?: {
          configured: boolean;
          keyId?: string;
          orderId?: string;
          amountPaise?: number;
          currency?: string;
        };
      };

      if (!resp.ok || !data.application) {
        setSubmitState('error');
        setErrorMessage(data.error ?? 'Could not submit application. Please check all fields.');
        return;
      }

      const appInfo = data.application;

      if (data.razorpay?.configured && data.razorpay.keyId && data.razorpay.orderId) {
        const loaded = await loadRazorpayScript();
        if (loaded && window.Razorpay) {
          const rzp = new window.Razorpay({
            key: data.razorpay.keyId,
            amount: data.razorpay.amountPaise,
            currency: data.razorpay.currency ?? 'INR',
            name: 'Future Fashion Council of India',
            description: `${appInfo.category} Membership Fee`,
            order_id: data.razorpay.orderId,
            prefill: {
              name: applicantName,
              email,
              contact: phone,
            },
            theme: { color: '#0A0A0A' },
            handler: async (paymentResp: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              const verifyResp = await fetch('/api/razorpay/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  referenceCode: appInfo.referenceCode,
                  ...paymentResp,
                }),
              });
              const verifiedData = (await verifyResp.json()) as { paymentStatus?: string };
              setReceipt({
                referenceCode: appInfo.referenceCode,
                category: appInfo.category,
                feeLabel: appInfo.feeLabel,
                paymentStatus: verifiedData.paymentStatus ?? 'paid',
              });
              setSubmitState('success');
            },
          });
          rzp.open();
          setReceipt({
            referenceCode: appInfo.referenceCode,
            category: appInfo.category,
            feeLabel: appInfo.feeLabel,
            paymentStatus: 'awaiting_payment',
          });
          setSubmitState('success');
          return;
        }
      }

      setReceipt({
        referenceCode: appInfo.referenceCode,
        category: appInfo.category,
        feeLabel: appInfo.feeLabel,
        paymentStatus: appInfo.paymentStatus,
      });
      setSubmitState('success');
      setApplicantName('');
      setBrandOrInstitute('');
      setEmail('');
      setPhone('');
      setCity('');
      setPortfolioUrl('');
      setStatement('');
      setChallengeAnswer('');
      setChallenge(makeChallenge());
    } catch {
      setSubmitState('error');
      setErrorMessage('Network error. Please try again shortly.');
    }
  }

  return (
    <div className="bg-white text-[#0A0A0A]">
      <section className="border-b border-[#E4E3DF] bg-[#F5F5F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-20">
          <p className="text-xs font-medium tracking-[0.16em] text-[#8F6F3D]">Membership</p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-normal mt-3 text-balance">
            Join the Council
          </h1>
          <p className="text-base text-[#525252] mt-4 max-w-2xl leading-relaxed">
            Four membership cohorts tailored across the Indian fashion ecosystem. Fee figures
            displayed below are clearly marked placeholders pending board ratification.
          </p>
        </div>
      </section>

      {/* Tier Comparison */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-20 border-b border-[#E4E3DF]">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-[#E4E3DF] border border-[#E4E3DF]">
          {MEMBERSHIP_TIERS.map((tier) => {
            const active = tier.id === selectedTierId;
            return (
              <div
                key={tier.id}
                className={`flex flex-col justify-between p-6 lg:p-7 transition-colors ${
                  active ? 'bg-[#0A0A0A] text-white' : 'bg-white text-[#0A0A0A]'
                }`}
              >
                <div className="space-y-4">
                  <div className="space-y-1">
                    <h2 className="font-editorial text-3xl font-normal">{tier.label}</h2>
                    <p
                      className={`text-xs tabular-nums ${
                        active ? 'text-[#D4B47C]' : 'text-[#8F6F3D]'
                      }`}
                    >
                      {tier.feeLabel}
                    </p>
                    <p className={`text-xs tabular-nums ${active ? 'text-neutral-400' : 'text-[#737373]'}`}>
                      Placeholder checkout amount: {formatInr(tier.placeholderAmountInr)}
                    </p>
                  </div>
                  <p className={`text-sm leading-relaxed ${active ? 'text-neutral-300' : 'text-[#525252]'}`}>
                    {tier.summary}
                  </p>
                  <div className="pt-4 border-t border-current/15 space-y-2">
                    <p className="text-xs font-semibold tracking-[0.06em]">Key Benefits</p>
                    <ul className={`space-y-2 text-xs leading-relaxed ${active ? 'text-neutral-300' : 'text-[#525252]'}`}>
                      {tier.benefits.map((b) => (
                        <li key={b} className="flex items-start gap-2">
                          <Check className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${active ? 'text-[#D4B47C]' : 'text-[#8F6F3D]'}`} aria-hidden="true" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTierId(tier.id);
                    const el = document.getElementById('membership-application-form');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`mt-8 w-full py-3 text-xs font-medium tracking-[0.06em] transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-[#0A0A0A] hover:bg-[#D4B47C]'
                      : 'border border-[#0A0A0A] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white'
                  }`}
                >
                  {active ? 'Selected Category' : `Select ${tier.label}`}
                </button>
              </div>
            );
          })}
        </div>

        {/* Eligibility Notes */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <h3 className="font-editorial text-3xl font-normal">
              Eligibility — {selectedTier.label}
            </h3>
            <p className="text-sm text-[#525252] mt-2 leading-relaxed">
              Review criteria below prior to submitting your online dossier.
            </p>
          </div>
          <div className="lg:col-span-8 divide-y divide-[#E4E3DF] border-t border-b border-[#E4E3DF]">
            {selectedTier.eligibility.map((item, idx) => (
              <div key={item} className="py-4 flex items-baseline gap-4 text-sm text-[#525252]">
                <span className="text-xs font-medium text-[#8F6F3D] tabular-nums">
                  0{idx + 1}
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Online Application Form */}
      <section id="membership-application-form" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-24">
        <div className="space-y-3 mb-10">
          <p className="text-xs font-medium tracking-[0.14em] text-[#8F6F3D]">
            Online Application
          </p>
          <h2 className="font-editorial text-3xl md:text-4xl font-normal">
            Submit Membership Application
          </h2>
          <div className="flex items-start gap-2.5 pt-2 text-xs text-[#525252]">
            <CreditCard className="w-4 h-4 text-[#8F6F3D] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              {razorpayConfigured
                ? 'Razorpay checkout is active. Upon submitting this form, a secure Razorpay payment modal will open to settle the category fee.'
                : 'Razorpay payment integration is ready. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Settings → Secrets to enable live fee checkout; until then, applications are recorded in PostgreSQL as awaiting payment confirmation.'}
            </p>
          </div>
        </div>

        {submitState === 'success' && receipt ? (
          <div className="border border-[#E4E3DF] bg-[#F5F5F3] p-8 md:p-10 space-y-5">
            <div className="w-11 h-11 border border-[#8F6F3D] text-[#8F6F3D] inline-flex items-center justify-center">
              <Check className="w-5 h-5" />
            </div>
            <h3 className="font-editorial text-3xl">Application Saved</h3>
            <p className="text-sm text-[#525252] leading-relaxed max-w-xl">
              Your {receipt.category} membership application has been logged with the FFCI
              secretariat. Keep the reference number below for correspondence.
            </p>
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-[#E4E3DF] text-xs">
              <div>
                <dt className="text-[#525252]">Reference Number</dt>
                <dd className="text-sm font-semibold text-[#0A0A0A] tabular-nums mt-1">
                  {receipt.referenceCode}
                </dd>
              </div>
              <div>
                <dt className="text-[#525252]">Category</dt>
                <dd className="text-sm font-medium text-[#0A0A0A] mt-1">{receipt.category}</dd>
              </div>
              <div>
                <dt className="text-[#525252]">Payment Status</dt>
                <dd className="text-sm font-medium text-[#0A0A0A] mt-1 capitalize">
                  {receipt.paymentStatus.replace(/_/g, ' ')}
                </dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => {
                setSubmitState('idle');
                setReceipt(null);
              }}
              className="bg-[#0A0A0A] text-white text-xs font-medium px-6 py-3 cursor-pointer"
            >
              Submit Another Application
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 border border-[#E4E3DF] p-6 md:p-10 bg-white">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="mem-category" className="block text-xs font-medium text-[#0A0A0A] mb-1.5">
                  Membership Category
                </label>
                <select
                  id="mem-category"
                  value={selectedTierId}
                  onChange={(e) =>
                    setSelectedTierId(
                      e.target.value as 'designer' | 'student' | 'institute' | 'brand',
                    )
                  }
                  className="w-full border border-[#E4E3DF] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
                >
                  {MEMBERSHIP_TIERS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label} — {t.feeLabel}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="mem-name" className="block text-xs font-medium text-[#0A0A0A] mb-1.5">
                  Applicant Full Name
                </label>
                <input
                  id="mem-name"
                  type="text"
                  required
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  className="w-full border border-[#E4E3DF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="mem-brand" className="block text-xs font-medium text-[#0A0A0A] mb-1.5">
                  Label / Institute / Brand Name
                </label>
                <input
                  id="mem-brand"
                  type="text"
                  required
                  value={brandOrInstitute}
                  onChange={(e) => setBrandOrInstitute(e.target.value)}
                  className="w-full border border-[#E4E3DF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>
              <div>
                <label htmlFor="mem-city" className="block text-xs font-medium text-[#0A0A0A] mb-1.5">
                  City
                </label>
                <input
                  id="mem-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full border border-[#E4E3DF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="mem-email" className="block text-xs font-medium text-[#0A0A0A] mb-1.5">
                  Email Address
                </label>
                <input
                  id="mem-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-[#E4E3DF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>
              <div>
                <label htmlFor="mem-phone" className="block text-xs font-medium text-[#0A0A0A] mb-1.5">
                  Phone Number
                </label>
                <input
                  id="mem-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border border-[#E4E3DF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="mem-portfolio" className="block text-xs font-medium text-[#0A0A0A] mb-1.5">
                Portfolio or Website URL (Optional, https://)
              </label>
              <input
                id="mem-portfolio"
                type="url"
                placeholder="https://"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                className="w-full border border-[#E4E3DF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>

            <div>
              <label htmlFor="mem-statement" className="block text-xs font-medium text-[#0A0A0A] mb-1.5">
                Statement of Practice (Minimum 20 characters)
              </label>
              <textarea
                id="mem-statement"
                required
                minLength={20}
                rows={4}
                value={statement}
                onChange={(e) => setStatement(e.target.value)}
                placeholder="Describe your work, design focus, or institutional affiliation..."
                className="w-full border border-[#E4E3DF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>

            <SpamShieldField
              idPrefix="membership"
              challengeA={challenge.a}
              challengeB={challenge.b}
              challengeAnswer={challengeAnswer}
              onChallengeChange={setChallengeAnswer}
              honeypot={honeypot}
              onHoneypotChange={setHoneypot}
            />

            {submitState === 'error' && (
              <p className="text-xs text-red-700" role="alert">
                {errorMessage}
              </p>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#E4E3DF]">
              <p className="text-xs text-[#525252] tabular-nums">
                Selected fee: <span className="font-semibold text-[#0A0A0A]">{formatInr(selectedTier.placeholderAmountInr)}</span> ({selectedTier.label})
              </p>
              <button
                type="submit"
                disabled={submitState === 'submitting'}
                className="bg-[#0A0A0A] text-white text-xs font-medium px-8 py-3.5 hover:bg-[#8F6F3D] transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitState === 'submitting'
                  ? 'Submitting...'
                  : razorpayConfigured
                  ? 'Apply & Proceed to Razorpay'
                  : 'Submit Application'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
