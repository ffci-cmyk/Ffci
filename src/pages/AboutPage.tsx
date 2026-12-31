import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CurveMotif } from '../components/CurveMotif';
import { EditorialPlate } from '../components/EditorialPlate';
import { LEADERSHIP_PLACEHOLDERS } from '../db/seedData';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="bg-white text-[#0A0A0A]">
      {/* Page Masthead */}
      <section className="border-b border-[#E4E3DF] bg-[#F5F5F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-24">
          <p className="text-xs font-medium tracking-[0.16em] text-[#8F6F3D]">About FFCI</p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-normal mt-3 max-w-3xl text-balance leading-[1.08]">
            Stewarding the creative, ethical, and commercial future of Indian fashion.
          </h1>
          <p className="text-base text-[#525252] mt-6 max-w-2xl leading-relaxed">
            [Establishment Summary Placeholder] Founded to serve as an inclusive national council
            supporting designers, regional craft communities, academic institutions, and apparel
            enterprises across India.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <EditorialPlate
              label="Council Archive Plate — Story Visual Placeholder"
              caption="Replace with institutional photography or headquarters study."
              tone="dark"
              aspect="portrait"
              index="01"
            />
          </div>
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-editorial text-3xl md:text-4xl font-normal">Our Story</h2>
            <p className="text-[15px] md:text-base text-[#525252] leading-relaxed max-w-prose">
              [Institutional History Placeholder — Paragraph 01] The Future Fashion Council of India
              (FFCI) was conceived to bridge independent design practice with structured national
              representation. Across India’s diverse textile regions and metropolitan design hubs,
              creators share a need for transparent calendars, peer mentorship, and collaborative
              research.
            </p>
            <p className="text-[15px] md:text-base text-[#525252] leading-relaxed max-w-prose">
              [Institutional History Placeholder — Paragraph 02] Rather than centering only on
              runway spectacle, FFCI balances seasonal presentations with year-round initiatives in
              young talent development, craft attribution, design education, and responsible
              material innovation.
            </p>
            <CurveMotif variant="arc" className="w-56 h-16 mt-4" strokeColor="#B08D57" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-[#E4E3DF]">
              <div className="space-y-3">
                <h3 className="font-editorial text-2xl">Vision</h3>
                <p className="text-sm text-[#525252] leading-relaxed">
                  [Vision Statement Placeholder] To nurture a globally respected, equitable, and
                  environmentally accountable Indian fashion ecosystem rooted in living craft and
                  original design thought.
                </p>
              </div>
              <div className="space-y-3">
                <h3 className="font-editorial text-2xl">Mission</h3>
                <p className="text-sm text-[#525252] leading-relaxed">
                  [Mission Statement Placeholder] To convene designers, students, institutes, and
                  brands through transparent showcases, shared directories, mentorship fellowships,
                  and industry dialogues.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Leadership Team */}
      <section className="bg-[#F5F5F3] border-y border-[#E4E3DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 md:py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-[#8F6F3D]">Governance</p>
              <h2 className="font-editorial text-3xl md:text-4xl mt-2 font-normal">
                Leadership Team
              </h2>
            </div>
            <p className="text-xs text-[#525252]">
              Placeholder profiles — replace with appointed council officers
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {LEADERSHIP_PLACEHOLDERS.map((leader, idx) => (
              <article key={leader.role} className="space-y-4">
                <EditorialPlate
                  label={leader.plate}
                  tone={idx % 2 === 0 ? 'stone' : 'charcoal'}
                  aspect="portrait"
                  index={`0${idx + 1}`}
                  compact
                />
                <div className="space-y-1.5">
                  <p className="text-xs text-[#8F6F3D] font-medium">{leader.role}</p>
                  <h3 className="font-editorial text-xl text-[#0A0A0A]">{leader.name}</h3>
                  <p className="text-xs text-[#525252] leading-relaxed">{leader.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <h2 className="font-editorial text-3xl font-normal">Collaborate with the Council</h2>
          <p className="text-sm text-[#525252]">
            Explore membership cohorts or reach the secretariat directly.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/membership')}
            className="inline-flex items-center gap-2 bg-[#0A0A0A] text-white text-xs font-medium px-6 py-3.5 hover:bg-[#8F6F3D] transition-colors cursor-pointer"
          >
            Become a Member
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="inline-flex items-center gap-2 border border-[#0A0A0A] text-[#0A0A0A] text-xs font-medium px-6 py-3.5 hover:border-[#8F6F3D] hover:text-[#8F6F3D] transition-colors cursor-pointer"
          >
            Contact Secretariat
          </button>
        </div>
      </section>
    </div>
  );
}
