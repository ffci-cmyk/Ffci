import React from 'react';
import { ArrowRight } from 'lucide-react';
import { EditorialPlate } from '../components/EditorialPlate';
import { INITIATIVES_LIST } from '../db/seedData';

interface InitiativesPageProps {
  onNavigate: (path: string) => void;
}

export function InitiativesPage({ onNavigate }: InitiativesPageProps) {
  return (
    <div className="bg-white text-[#0A0A0A]">
      <section className="border-b border-[#E4E3DF] bg-[#F5F5F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-20">
          <p className="text-xs font-medium tracking-[0.16em] text-[#8F6F3D]">Programs</p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-normal mt-3 text-balance">
            Council Initiatives
          </h1>
          <p className="text-base text-[#525252] mt-4 max-w-2xl leading-relaxed">
            Four enduring pillars guiding FFCI research, fellowships, craft stewardship, and academic
            collaboration throughout the year.
          </p>
          <nav
            aria-label="Initiative sections"
            className="flex flex-wrap gap-x-6 gap-y-2 mt-8 text-xs font-medium"
          >
            {INITIATIVES_LIST.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="text-[#525252] hover:text-[#0A0A0A] border-b border-transparent hover:border-[#B08D57] pb-1 transition-colors"
              >
                {item.index}. {item.title}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 divide-y divide-[#E4E3DF]">
        {INITIATIVES_LIST.map((item, idx) => (
          <article
            key={item.id}
            id={item.id}
            className="py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
          >
            <div className={`lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
              <EditorialPlate
                label={item.plateLabel}
                tone={idx % 2 === 0 ? 'dark' : 'stone'}
                aspect="landscape"
                index={item.index}
              />
            </div>
            <div className={`lg:col-span-6 space-y-5 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
              <p className="text-xs font-medium tracking-[0.14em] text-[#8F6F3D] tabular-nums">
                Initiative {item.index}
              </p>
              <h2 className="font-editorial text-4xl font-normal">{item.title}</h2>
              <p className="font-editorial italic text-xl text-[#525252]">{item.subtitle}</p>
              <p className="text-[15px] text-[#525252] leading-relaxed max-w-prose">
                {item.description}
              </p>
              <ul className="space-y-2.5 pt-4 border-t border-[#E4E3DF] text-sm text-[#525252]">
                {item.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3">
                    <span className="text-[#8F6F3D]" aria-hidden="true">
                      —
                    </span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/membership')}
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#0A0A0A] hover:text-[#8F6F3D] border-b border-[#0A0A0A] hover:border-[#8F6F3D] pb-1 cursor-pointer"
                >
                  Participate Through Membership
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
