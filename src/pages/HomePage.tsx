import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { CurveMotif } from '../components/CurveMotif';
import { EditorialPlate } from '../components/EditorialPlate';
import { NewsletterBar } from '../components/NewsletterBar';
import { PARTNER_PLACEHOLDERS } from '../db/seedData';
import type { BannerRecord, EventRecord, MemberRecord, NewsArticleRecord } from '../types';

interface HomePageProps {
  banners: BannerRecord[];
  events: EventRecord[];
  members: MemberRecord[];
  news: NewsArticleRecord[];
  onNavigate: (path: string) => void;
}

export function HomePage({ banners, events, members, news, onNavigate }: HomePageProps) {
  const activeBanners = banners.filter((b) => b.active);
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying || activeBanners.length <= 1) return;
    const id = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % activeBanners.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [isPlaying, activeBanners.length]);

  useEffect(() => {
    if (slideIndex >= activeBanners.length) {
      setSlideIndex(0);
    }
  }, [activeBanners.length, slideIndex]);

  const currentBanner = activeBanners[slideIndex] ?? {
    id: 0,
    title: 'Shaping the Next Chapter of Indian Fashion',
    subtitle:
      '[Hero Season Placeholder] Convening independent designers, craft clusters, design institutes, and forward-thinking brands across India.',
    ctaLabel: 'Explore Upcoming Events',
    ctaHref: '/events',
    plateLabel: 'Hero Visual Placeholder 01',
    mediaType: 'editorial-slide',
    theme: 'dark',
    sortOrder: 0,
    active: true,
  };

  const upcomingEvents = events.filter((e) => e.status === 'upcoming').slice(0, 3);
  const featuredMembers = members.filter((m) => m.featured).slice(0, 4);
  const leadNews = news[0];
  const secondaryNews = news.slice(1, 4);

  const isDarkHero = currentBanner.theme === 'dark';

  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="bg-white text-[#0A0A0A]">
      {/* 1. Hero Slider */}
      <section
        aria-label="Featured highlights"
        className={`relative overflow-hidden border-b border-[#E4E3DF] transition-colors duration-300 ${
          isDarkHero ? 'bg-[#0B0B0B] text-white' : 'bg-[#F5F5F3] text-[#0A0A0A]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 md:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8 relative z-10">
              <div className="space-y-5">
                <p
                  className={`text-xs font-medium tracking-[0.16em] ${
                    isDarkHero ? 'text-[#D4B47C]' : 'text-[#8F6F3D]'
                  }`}
                >
                  Future Fashion Council of India · Editorial Edition
                </p>
                <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[58px] leading-[1.06] font-normal text-balance">
                  {currentBanner.title}
                </h1>
                <p
                  className={`text-base md:text-[17px] leading-relaxed max-w-xl ${
                    isDarkHero ? 'text-neutral-300' : 'text-[#525252]'
                  }`}
                >
                  {currentBanner.subtitle}
                </p>
              </div>

              <div className="space-y-8">
                <div className="flex flex-wrap items-center gap-5">
                  <a
                    href={currentBanner.ctaHref}
                    onClick={(e) => handleLink(e, currentBanner.ctaHref)}
                    className={`inline-flex items-center gap-2.5 px-6 py-3.5 text-xs font-medium tracking-[0.06em] transition-colors ${
                      isDarkHero
                        ? 'bg-white text-[#0A0A0A] hover:bg-[#D4B47C]'
                        : 'bg-[#0A0A0A] text-white hover:bg-[#8F6F3D]'
                    }`}
                  >
                    {currentBanner.ctaLabel}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href="/membership"
                    onClick={(e) => handleLink(e, '/membership')}
                    className={`text-xs font-medium tracking-[0.06em] underline underline-offset-4 transition-colors ${
                      isDarkHero
                        ? 'text-neutral-200 hover:text-[#D4B47C]'
                        : 'text-[#0A0A0A] hover:text-[#8F6F3D]'
                    }`}
                  >
                    Apply for Membership
                  </a>
                </div>

                {activeBanners.length > 1 && (
                  <div className="flex items-center justify-between pt-4 border-t border-current/15 max-w-md">
                    <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
                      {activeBanners.map((b, idx) => (
                        <button
                          key={b.id}
                          type="button"
                          role="tab"
                          aria-selected={idx === slideIndex}
                          aria-label={`Show slide ${idx + 1}: ${b.title}`}
                          onClick={() => setSlideIndex(idx)}
                          className={`h-1 transition-all cursor-pointer ${
                            idx === slideIndex
                              ? 'w-10 bg-[#B08D57]'
                              : isDarkHero
                              ? 'w-4 bg-white/30 hover:bg-white/60'
                              : 'w-4 bg-black/20 hover:bg-black/50'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setSlideIndex(
                            (prev) => (prev - 1 + activeBanners.length) % activeBanners.length,
                          )
                        }
                        aria-label="Previous slide"
                        className="p-2 hover:text-[#B08D57] transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsPlaying((p) => !p)}
                        aria-label={isPlaying ? 'Pause hero slideshow' : 'Play hero slideshow'}
                        className="p-2 hover:text-[#B08D57] transition-colors cursor-pointer"
                      >
                        {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSlideIndex((prev) => (prev + 1) % activeBanners.length)
                        }
                        aria-label="Next slide"
                        className="p-2 hover:text-[#B08D57] transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <EditorialPlate
                label={currentBanner.plateLabel}
                caption={
                  currentBanner.mediaType === 'video-placeholder'
                    ? 'Hero showreel / campaign video frame placeholder.'
                    : 'Replace with high-resolution editorial campaign photography in production.'
                }
                tone={isDarkHero ? 'charcoal' : 'stone'}
                aspect="landscape"
                isVideo={currentBanner.mediaType === 'video-placeholder'}
                index={`0${slideIndex + 1}`}
                className="w-full h-full min-h-[300px] lg:min-h-[420px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Short Intro */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8 space-y-5">
            <p className="text-xs font-medium tracking-[0.14em] text-[#8F6F3D]">
              About the Council
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] font-normal text-balance">
              An independent national platform uniting design craft, contemporary labels, and
              sustainable fashion futures.
            </h2>
            <p className="text-[15px] md:text-base text-[#525252] leading-relaxed max-w-2xl">
              The Future Fashion Council of India (FFCI) provides structured representation,
              editorial visibility, mentorship, and seasonal programming for designers, students,
              institutes, and apparel brands across India.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-end gap-5">
            <CurveMotif variant="arc" className="w-48 h-16" strokeColor="#B08D57" />
            <a
              href="/about"
              onClick={(e) => handleLink(e, '/about')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#0A0A0A] hover:text-[#8F6F3D] border-b border-[#0A0A0A] hover:border-[#8F6F3D] pb-1 transition-colors"
            >
              Read the Council Story
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* 3. Upcoming Events */}
      <section className="bg-[#F5F5F3] border-y border-[#E4E3DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 md:py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-[#8F6F3D]">
                Seasonal Calendar
              </p>
              <h2 className="font-editorial text-3xl md:text-4xl mt-2 font-normal">
                Upcoming Events
              </h2>
            </div>
            <a
              href="/events"
              onClick={(e) => handleLink(e, '/events')}
              className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.06em] text-[#0A0A0A] hover:text-[#8F6F3D] whitespace-nowrap shrink-0"
            >
              View Full Calendar
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {upcomingEvents.map((ev, idx) => (
              <article
                key={ev.id}
                className="flex flex-col bg-white border border-[#E4E3DF] group"
              >
                <EditorialPlate
                  label={ev.plateLabel}
                  tone={idx % 2 === 0 ? 'dark' : 'stone'}
                  aspect="landscape"
                  compact
                />
                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#525252]">
                      <span>{ev.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ev.city}</span>
                    </div>
                    <h3 className="font-editorial text-2xl leading-snug text-[#0A0A0A]">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-[#525252] tabular-nums">{ev.dateLabel}</p>
                    <p className="text-sm text-[#525252] leading-relaxed">{ev.summary}</p>
                  </div>
                  <a
                    href="/events"
                    onClick={(e) => handleLink(e, '/events')}
                    className="inline-flex items-center gap-2 text-xs font-medium text-[#0A0A0A] group-hover:text-[#8F6F3D] transition-colors"
                  >
                    Schedule & Register
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Designers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 md:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-[#8F6F3D]">
              Member Directory
            </p>
            <h2 className="font-editorial text-3xl md:text-4xl mt-2 font-normal">
              Featured Designers & Fellows
            </h2>
          </div>
          <a
            href="/designers"
            onClick={(e) => handleLink(e, '/designers')}
            className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.06em] text-[#0A0A0A] hover:text-[#8F6F3D] whitespace-nowrap shrink-0"
          >
            Browse All Members
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {featuredMembers.map((member, idx) => (
            <a
              key={member.id}
              href={`/designers/${member.slug}`}
              onClick={(e) => handleLink(e, `/designers/${member.slug}`)}
              className="group block space-y-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B08D57]"
            >
              <EditorialPlate
                label={member.plateLabel}
                tone={idx % 2 === 0 ? 'light' : 'charcoal'}
                aspect="portrait"
                index={`0${idx + 1}`}
                compact
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#525252]">
                  <span>{member.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{member.city}</span>
                </div>
                <h3 className="font-editorial text-xl text-[#0A0A0A] group-hover:text-[#8F6F3D] transition-colors">
                  {member.name}
                </h3>
                <p className="text-xs text-[#525252]">{member.specialty}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 5. Latest News — Editorial 3-Tier Salience */}
      <section className="border-t border-[#E4E3DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 md:py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-[#8F6F3D]">
                FFCI Journal
              </p>
              <h2 className="font-editorial text-3xl md:text-4xl mt-2 font-normal">
                Latest News & Essays
              </h2>
            </div>
            <a
              href="/news"
              onClick={(e) => handleLink(e, '/news')}
              className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.06em] text-[#0A0A0A] hover:text-[#8F6F3D] whitespace-nowrap shrink-0"
            >
              Read All Articles
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {leadNews && (
              <article className="lg:col-span-7 flex flex-col gap-5">
                <a
                  href={`/news/${leadNews.slug}`}
                  onClick={(e) => handleLink(e, `/news/${leadNews.slug}`)}
                  className="group block space-y-5"
                >
                  <EditorialPlate
                    label={leadNews.plateLabel}
                    tone="dark"
                    aspect="landscape"
                    index="01"
                  />
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#525252]">
                      <span>{leadNews.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{leadNews.publishedLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{leadNews.readTimeLabel}</span>
                    </div>
                    <h3 className="font-editorial text-3xl leading-tight group-hover:text-[#8F6F3D] transition-colors">
                      {leadNews.title}
                    </h3>
                    <p className="text-sm md:text-[15px] text-[#525252] leading-relaxed max-w-2xl">
                      {leadNews.excerpt}
                    </p>
                  </div>
                </a>
              </article>
            )}

            <div className="lg:col-span-5 divide-y divide-[#E4E3DF] border-t lg:border-t-0 lg:border-l border-[#E4E3DF] lg:pl-10">
              {secondaryNews.map((item) => (
                <article key={item.id} className="py-6 first:pt-0 last:pb-0">
                  <a
                    href={`/news/${item.slug}`}
                    onClick={(e) => handleLink(e, `/news/${item.slug}`)}
                    className="group block space-y-2"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#525252]">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.publishedLabel}</span>
                    </div>
                    <h3 className="font-editorial text-2xl leading-snug group-hover:text-[#8F6F3D] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#525252] leading-relaxed">{item.excerpt}</p>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0A0A0A] group-hover:text-[#8F6F3D] pt-1">
                      Read Article
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </span>
                  </a>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Membership Call-to-Action */}
      <section className="bg-[#0A0A0A] text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 md:py-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-medium tracking-[0.16em] text-[#D4B47C]">
                Council Membership
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl leading-[1.1] font-normal text-balance">
                Join India’s collective voice for emerging and established fashion.
              </h2>
              <p className="text-sm md:text-base text-neutral-300 leading-relaxed max-w-xl">
                Open pathways for Designers, Students, Institutes, and Brands — reviewed by the
                council board with structured benefits across events, directories, and mentorship.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-4">
              <a
                href="/membership"
                onClick={(e) => handleLink(e, '/membership')}
                className="inline-flex items-center justify-center gap-2.5 bg-white text-[#0A0A0A] px-8 py-4 text-xs font-medium tracking-[0.08em] hover:bg-[#D4B47C] transition-colors"
              >
                Explore Membership Tiers
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="/initiatives"
                onClick={(e) => handleLink(e, '/initiatives')}
                className="text-xs font-medium tracking-[0.06em] text-neutral-300 hover:text-white underline underline-offset-4"
              >
                View Council Initiatives
              </a>
            </div>
          </div>
        </div>
        <CurveMotif
          variant="sweep"
          strokeColor="#B08D57"
          className="absolute -right-24 -bottom-16 w-[560px] h-[200px] opacity-40"
        />
      </section>

      {/* 7. Partners (Clearly Marked Placeholders) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-20 border-b border-[#E4E3DF]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-10">
          <h2 className="font-editorial text-2xl md:text-3xl font-normal">
            Institutional & Industry Partners
          </h2>
          <p className="text-xs text-[#525252]">
            Placeholder partner roster — update before launch
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-px bg-[#E4E3DF] border border-[#E4E3DF]">
          {PARTNER_PLACEHOLDERS.map((partner) => (
            <div
              key={partner}
              className="bg-white py-8 px-4 flex items-center justify-center text-center text-xs font-medium text-[#525252] tracking-[0.04em]"
            >
              {partner}
            </div>
          ))}
        </div>
      </section>

      {/* 8. Newsletter Signup */}
      <section className="bg-[#F5F5F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-2">
              <p className="text-xs font-medium tracking-[0.14em] text-[#8F6F3D]">
                FFCI Dispatch
              </p>
              <h2 className="font-editorial text-3xl md:text-4xl font-normal">
                Receive event announcements and seasonal calls.
              </h2>
            </div>
            <div className="lg:col-span-6 max-w-lg w-full lg:ml-auto">
              <NewsletterBar variant="light" idPrefix="home-news" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
