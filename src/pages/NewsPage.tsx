import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { EditorialPlate } from '../components/EditorialPlate';
import { filterArticles } from '../utils/validation';
import type { NewsArticleRecord } from '../types';

interface NewsPageProps {
  news: NewsArticleRecord[];
  selectedSlug?: string;
  onNavigate: (path: string) => void;
}

export function NewsPage({ news, selectedSlug, onNavigate }: NewsPageProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(news.map((n) => n.category))).sort()],
    [news],
  );

  const filtered = useMemo(() => filterArticles(news, query, category), [news, query, category]);

  if (selectedSlug) {
    const article = news.find((n) => n.slug === selectedSlug);
    if (!article) {
      return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 py-24 text-center space-y-5">
          <h1 className="font-editorial text-4xl">Article not found</h1>
          <button
            type="button"
            onClick={() => onNavigate('/news')}
            className="inline-flex items-center gap-2 bg-[#0A0A0A] text-white text-xs font-medium px-6 py-3 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Journal
          </button>
        </div>
      );
    }

    const paragraphs = article.body.split(/\n\n+/).filter(Boolean);

    return (
      <article className="bg-white text-[#0A0A0A]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 py-12 md:py-20">
          <button
            type="button"
            onClick={() => onNavigate('/news')}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#525252] hover:text-[#0A0A0A] mb-10 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Journal & News
          </button>

          <header className="space-y-4 mb-10">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#8F6F3D] font-medium">
              <span>{article.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{article.publishedLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{article.readTimeLabel}</span>
            </div>
            <h1 className="font-editorial text-4xl sm:text-5xl font-normal leading-[1.1] text-balance">
              {article.title}
            </h1>
            <p className="text-base md:text-lg text-[#525252] leading-relaxed">{article.excerpt}</p>
            <p className="text-xs text-[#525252] pt-2 border-t border-[#E4E3DF]">
              By {article.authorName}
            </p>
          </header>

          <EditorialPlate
            label={article.plateLabel}
            tone="dark"
            aspect="landscape"
            className="mb-12"
          />

          <div className="max-w-prose mx-auto space-y-6 text-[16px] leading-[1.85] text-[#262626]">
            {paragraphs.map((para, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'first-letter:text-5xl first-letter:font-editorial first-letter:float-left first-letter:mr-3 first-letter:leading-none first-letter:text-[#0A0A0A]'
                    : ''
                }
              >
                {para}
              </p>
            ))}
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="bg-white text-[#0A0A0A]">
      <section className="border-b border-[#E4E3DF] bg-[#F5F5F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-20">
          <p className="text-xs font-medium tracking-[0.16em] text-[#8F6F3D]">Editorial</p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-normal mt-3">
            Journal & News
          </h1>
          <p className="text-base text-[#525252] mt-4 max-w-2xl leading-relaxed">
            Announcements, craft essays, policy briefs, and open calls from across the council.
          </p>

          <div className="mt-10 flex flex-col md:flex-row gap-4 md:items-end justify-between">
            <div className="flex flex-wrap gap-1 bg-white border border-[#E4E3DF] p-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    category === cat
                      ? 'bg-[#0A0A0A] text-white'
                      : 'text-[#525252] hover:text-[#0A0A0A]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-80">
              <Search
                className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search articles"
                placeholder="Search articles..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-white border border-[#E4E3DF] pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#0A0A0A]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-20">
        {filtered.length === 0 ? (
          <div className="py-16 text-center border border-[#E4E3DF] bg-[#F5F5F3]">
            <p className="font-editorial text-2xl">No articles match your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-14">
            {filtered.map((item, idx) => (
              <article key={item.id} className="space-y-4">
                <a
                  href={`/news/${item.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/news/${item.slug}`);
                  }}
                  className="group block space-y-4"
                >
                  <EditorialPlate
                    label={item.plateLabel}
                    tone={idx % 2 === 0 ? 'dark' : 'stone'}
                    aspect="landscape"
                    index={`0${idx + 1}`}
                    compact
                  />
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#525252]">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.publishedLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.readTimeLabel}</span>
                    </div>
                    <h2 className="font-editorial text-3xl leading-snug group-hover:text-[#8F6F3D] transition-colors">
                      {item.title}
                    </h2>
                    <p className="text-sm text-[#525252] leading-relaxed">{item.excerpt}</p>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0A0A0A] group-hover:text-[#8F6F3D] pt-1">
                      Read Article
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </a>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
