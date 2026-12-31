import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, Search } from 'lucide-react';
import { EditorialPlate } from '../components/EditorialPlate';
import { filterMembers, sanitizeUrl } from '../utils/validation';
import type { MemberRecord } from '../types';

interface DesignersPageProps {
  members: MemberRecord[];
  selectedSlug?: string;
  onNavigate: (path: string) => void;
}

export function DesignersPage({ members, selectedSlug, onNavigate }: DesignersPageProps) {
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('All');
  const [category, setCategory] = useState('All');

  const cities = useMemo(() => {
    const unique = Array.from(new Set(members.map((m) => m.city))).sort();
    return ['All', ...unique];
  }, [members]);

  const categories = ['All', 'Designer', 'Student', 'Institute', 'Brand'];

  const filtered = useMemo(
    () => filterMembers(members, query, city, category),
    [members, query, city, category],
  );

  if (selectedSlug) {
    const profile = members.find((m) => m.slug === selectedSlug);
    if (!profile) {
      return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 py-24 text-center space-y-5">
          <h1 className="font-editorial text-4xl">Profile not found</h1>
          <p className="text-sm text-[#525252]">
            The requested directory entry may have been archived or removed.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/designers')}
            className="inline-flex items-center gap-2 bg-[#0A0A0A] text-white text-xs font-medium px-6 py-3 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Directory
          </button>
        </div>
      );
    }

    const safeWebsite = sanitizeUrl(profile.websiteUrl);

    return (
      <div className="bg-white text-[#0A0A0A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 md:py-16">
          <button
            type="button"
            onClick={() => onNavigate('/designers')}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#525252] hover:text-[#0A0A0A] mb-10 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Designers Directory
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <EditorialPlate
                label={profile.plateLabel}
                tone="dark"
                aspect="portrait"
                index="Profile"
              />
            </div>
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-3 border-b border-[#E4E3DF] pb-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#8F6F3D] font-medium">
                  <span>{profile.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{profile.city}</span>
                </div>
                <h1 className="font-editorial text-4xl sm:text-5xl font-normal">{profile.name}</h1>
                <p className="text-sm text-[#525252]">{profile.labelName}</p>
              </div>

              <div className="space-y-4">
                <h2 className="font-editorial text-2xl">Profile & Practice</h2>
                <p className="text-[15px] text-[#525252] leading-relaxed max-w-prose">
                  {profile.bio}
                </p>
              </div>

              <dl className="divide-y divide-[#E4E3DF] border-t border-b border-[#E4E3DF] text-sm">
                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs font-medium text-[#525252]">Discipline</dt>
                  <dd className="sm:col-span-2 text-[#0A0A0A]">{profile.specialty}</dd>
                </div>
                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs font-medium text-[#525252]">City</dt>
                  <dd className="sm:col-span-2 text-[#0A0A0A]">{profile.city}</dd>
                </div>
                <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-xs font-medium text-[#525252]">Collections & Work</dt>
                  <dd className="sm:col-span-2 text-[#525252]">{profile.collectionsNote}</dd>
                </div>
                {profile.instagramHandle && (
                  <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="text-xs font-medium text-[#525252]">Social Handle</dt>
                    <dd className="sm:col-span-2 text-[#0A0A0A]">{profile.instagramHandle}</dd>
                  </div>
                )}
                {safeWebsite && (
                  <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="text-xs font-medium text-[#525252]">Website</dt>
                    <dd className="sm:col-span-2">
                      <a
                        href={safeWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#0A0A0A] hover:text-[#8F6F3D] underline underline-offset-4"
                      >
                        Visit Website
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </dd>
                  </div>
                )}
              </dl>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="bg-[#0A0A0A] text-white text-xs font-medium px-6 py-3.5 hover:bg-[#8F6F3D] transition-colors cursor-pointer"
                >
                  Enquire via FFCI Secretariat
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white text-[#0A0A0A]">
      <section className="border-b border-[#E4E3DF] bg-[#F5F5F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-20">
          <p className="text-xs font-medium tracking-[0.16em] text-[#8F6F3D]">Directory</p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-normal mt-3">
            Designers & Members
          </h1>
          <p className="text-base text-[#525252] mt-4 max-w-2xl leading-relaxed">
            Search and filter council members by city and category. All names and studios shown are
            clearly marked placeholders pending official member onboarding.
          </p>

          {/* Search & Filters */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-5">
              <label htmlFor="member-search" className="block text-xs font-medium text-[#525252] mb-1.5">
                Search directory
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="member-search"
                  type="search"
                  placeholder="Name, label, or specialty..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full bg-white border border-[#E4E3DF] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
                />
              </div>
            </div>
            <div className="md:col-span-3">
              <label htmlFor="member-city" className="block text-xs font-medium text-[#525252] mb-1.5">
                City
              </label>
              <select
                id="member-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-white border border-[#E4E3DF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0A0A0A]"
              >
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All Cities' : c}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-4">
              <span className="block text-xs font-medium text-[#525252] mb-1.5">Category</span>
              <div className="flex flex-wrap gap-1 bg-white border border-[#E4E3DF] p-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      category === cat
                        ? 'bg-[#0A0A0A] text-white'
                        : 'text-[#525252] hover:text-[#0A0A0A]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-20">
        <div className="flex items-center justify-between mb-8 text-xs text-[#525252] tabular-nums">
          <span>Showing {filtered.length} directory entries</span>
          {(query || city !== 'All' || category !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCity('All');
                setCategory('All');
              }}
              className="text-[#0A0A0A] underline underline-offset-4 hover:text-[#8F6F3D] cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="py-16 text-center border border-[#E4E3DF] bg-[#F5F5F3]">
            <p className="font-editorial text-2xl">No matching members found.</p>
            <p className="text-sm text-[#525252] mt-2">
              Try adjusting your search query, city, or category filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {filtered.map((member, idx) => (
              <a
                key={member.id}
                href={`/designers/${member.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/designers/${member.slug}`);
                }}
                className="group block space-y-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B08D57]"
              >
                <EditorialPlate
                  label={member.plateLabel}
                  tone={idx % 2 === 0 ? 'light' : 'charcoal'}
                  aspect="portrait"
                  index={`0${idx + 1}`}
                  compact
                />
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-[#525252]">
                    <span>{member.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{member.city}</span>
                  </div>
                  <h2 className="font-editorial text-2xl text-[#0A0A0A] group-hover:text-[#8F6F3D] transition-colors">
                    {member.name}
                  </h2>
                  <p className="text-xs text-[#525252]">{member.labelName} · {member.specialty}</p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0A0A0A] group-hover:text-[#8F6F3D] pt-1">
                    View Profile
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
