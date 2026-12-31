import React from 'react';

interface SpamShieldFieldProps {
  idPrefix: string;
  challengeA: number;
  challengeB: number;
  challengeAnswer: string;
  onChallengeChange: (value: string) => void;
  honeypot: string;
  onHoneypotChange: (value: string) => void;
}

export function SpamShieldField({
  idPrefix,
  challengeA,
  challengeB,
  challengeAnswer,
  onChallengeChange,
  honeypot,
  onHoneypotChange,
}: SpamShieldFieldProps) {
  return (
    <div className="space-y-3">
      {/* Off-screen honeypot field for automated bots */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={`${idPrefix}-company-url`}>Leave this field blank</label>
        <input
          id={`${idPrefix}-company-url`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => onHoneypotChange(e.target.value)}
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
        <label
          htmlFor={`${idPrefix}-challenge`}
          className="text-xs text-[#525252] shrink-0"
        >
          Spam check: What is <span className="font-semibold text-[#0A0A0A] tabular-nums">{challengeA} + {challengeB}</span>?
        </label>
        <input
          id={`${idPrefix}-challenge`}
          type="text"
          inputMode="numeric"
          required
          placeholder="Answer"
          value={challengeAnswer}
          onChange={(e) => onChallengeChange(e.target.value)}
          className="w-28 border border-[#E4E3DF] bg-white px-3 py-2 text-sm text-[#0A0A0A] focus:outline-none focus:border-[#0A0A0A] tabular-nums"
        />
      </div>
    </div>
  );
}
