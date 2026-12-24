import React, { useState } from 'react';
import { BookOpen, Clock, Search, X, ArrowRight } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import FinalCTASection from '../components/FinalCTASection';

const topics = [
  'All',
  'What is UCO?',
  'Harmful Effects of Reusing Oil',
  'Biodiesel Benefits',
  'Waste Management Awareness',
  'Sustainability Tips',
  'Restaurant Compliance Guides',
];

export default function BlogPage() {
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [query, setQuery] = useState('');
  const [activePost, setActivePost] = useState(null);

  const filtered = siteConfig.blogPosts.filter((post) => {
    const matchTopic = selectedTopic === 'All' || post.category === selectedTopic;
    const matchQuery =
      post.title.toLowerCase().includes(query.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(query.toLowerCase());
    return matchTopic && matchQuery;
  });

  return (
    <div className="bg-[#07110D] text-[#F3F7F4]">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-[#25523C] bg-[#0B1912] py-16 text-white sm:py-20">
        <img
          src="/images/refinery-silhouette.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 max-h-56 w-full object-cover opacity-10 invert"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full border border-[#FDCB04]/50 bg-[#10291D] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#FDCB04]">
            Knowledge Hub &amp; Compliance Guides
          </span>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-extrabold sm:text-5xl">
            Reclaimo Sustainable Energy Blog &amp; Insights
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#C2D1C8] sm:text-lg">
            Practical resources for chefs, sweet-makers, restaurant owners, and sustainability teams across India on Used Cooking Oil science, FSSAI RUCO rules, and biodiesel benefits.
          </p>
        </div>
      </section>

      {/* Filter + Posts */}
      <section className="border-b border-[#25523C] bg-[#07110D] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex flex-wrap gap-2">
              {topics.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedTopic(t)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    selectedTopic === t
                      ? 'bg-[#FDCB04] text-[#07110D]'
                      : 'border border-[#25523C] bg-[#0E2018] text-[#D6E2DB] hover:border-[#FDCB04]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#8FA899]" />
              <input
                type="text"
                placeholder="Search articles..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-xl border border-[#25523C] bg-[#0E2018] py-2.5 pl-10 pr-4 text-sm text-[#F3F7F4] placeholder:text-[#7E9B8B] outline-none focus:border-[#FDCB04]"
              />
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((post) => (
              <article
                key={post.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#25523C] bg-[#0E2018] shadow-soft transition hover:border-[#FDCB04]"
              >
                <img
                  src={post.image}
                  alt={post.title}
                  className="h-48 w-full object-cover"
                />
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-full border border-[#3A9D23]/60 bg-[#102B1C] px-2.5 py-1 font-bold text-[#78D04B]">
                        {post.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#8FA899]">
                        <Clock className="h-3.5 w-3.5" />
                        {post.readTime}
                      </span>
                    </div>

                    <h2 className="mt-3 font-display text-lg font-bold leading-snug text-[#F3F7F4]">
                      {post.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#C2D1C8]">{post.excerpt}</p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#234C38] pt-4">
                    <span className="text-xs text-[#8FA899]">{post.date}</span>
                    <button
                      type="button"
                      onClick={() => setActivePost(post)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FDCB04] hover:text-[#78D04B]"
                    >
                      <span>Read Full Guide</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FinalCTASection />

      {/* Article Reader Modal */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActivePost(null);
          }}
        >
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#2A5C44] bg-[#0D1E16] text-[#F3F7F4] shadow-2xl">
            <button
              type="button"
              onClick={() => setActivePost(null)}
              className="absolute right-3 top-3 z-10 rounded-xl bg-black/75 p-2 text-white hover:bg-black"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={activePost.image}
              alt={activePost.title}
              className="h-56 w-full object-cover"
            />
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full border border-[#3A9D23]/60 bg-[#102B1C] px-3 py-1 font-bold text-[#78D04B]">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{activePost.category}</span>
                </span>
                <span className="text-[#8FA899]">{activePost.date}</span>
                <span className="text-[#8FA899]">• {activePost.readTime}</span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-extrabold text-[#F3F7F4]">
                {activePost.title}
              </h3>

              <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#D6E2DB]">
                {activePost.content.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
