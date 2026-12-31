import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';

interface NewsletterBarProps {
  variant?: 'light' | 'dark';
  idPrefix: string;
}

export function NewsletterBar({ variant = 'light', idPrefix }: NewsletterBarProps) {
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('submitting');
    setMessage('');
    try {
      const resp = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), honeypot }),
      });
      const data = (await resp.json()) as { message?: string; error?: string };
      if (!resp.ok) {
        setStatus('error');
        setMessage(data.error ?? 'Could not subscribe. Please try again.');
        return;
      }
      setStatus('success');
      setMessage(data.message ?? 'Subscribed to the FFCI dispatch.');
      setEmail('');
    } catch {
      setStatus('error');
      setMessage('Network error. Please try again shortly.');
    }
  }

  const isDark = variant === 'dark';

  return (
    <form onSubmit={handleSubmit} className="w-full" noValidate={false}>
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={`${idPrefix}-hp`}>Leave blank</label>
        <input
          id={`${idPrefix}-hp`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>
      <div
        className={`flex flex-col sm:flex-row items-stretch sm:items-center border-b transition-colors ${
          isDark
            ? 'border-white/30 focus-within:border-[#B08D57]'
            : 'border-[#0A0A0A]/25 focus-within:border-[#0A0A0A]'
        }`}
      >
        <label htmlFor={`${idPrefix}-email`} className="sr-only">
          Email address for newsletter
        </label>
        <input
          id={`${idPrefix}-email`}
          type="email"
          required
          placeholder="Your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`flex-1 bg-transparent py-3 pr-4 text-sm focus:outline-none ${
            isDark
              ? 'text-white placeholder:text-neutral-400'
              : 'text-[#0A0A0A] placeholder:text-[#737373]'
          }`}
        />
        <button
          type="submit"
          disabled={status === 'submitting'}
          className={`inline-flex items-center justify-center gap-2 py-3 px-4 text-xs font-medium tracking-[0.06em] whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-60 ${
            isDark
              ? 'text-[#D4B47C] hover:text-white'
              : 'text-[#0A0A0A] hover:text-[#8F6F3D]'
          }`}
        >
          {status === 'submitting' ? 'Subscribing...' : 'Subscribe'}
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
      {message && (
        <p
          className={`mt-2.5 text-xs flex items-center gap-1.5 ${
            status === 'success'
              ? isDark
                ? 'text-[#D4B47C]'
                : 'text-[#6B532B]'
              : isDark
              ? 'text-red-300'
              : 'text-red-700'
          }`}
          role="status"
        >
          {status === 'success' && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
          {message}
        </p>
      )}
    </form>
  );
}
