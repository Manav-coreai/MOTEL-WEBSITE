import { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { UpdateArticle, UpdateCategory, WHATS_NEW } from '../data/hospitalityData';
import { FadeInBlock, SafeImage, TextReveal } from './MotionPrimitives';

interface WhatsNewSectionProps {
  onApplyUpdateAction: (opts: { spaceId?: string; addonId?: string }) => void;
}

type NewsFilter = 'All' | UpdateCategory;
const NEWS_TABS: NewsFilter[] = ['All', 'New Spaces', 'Dining', 'Events'];

export function WhatsNewSection({ onApplyUpdateAction }: WhatsNewSectionProps) {
  const [activeTab, setActiveTab] = useState<NewsFilter>('All');
  const [selectedArticle, setSelectedArticle] = useState<UpdateArticle | null>(null);

  const filteredArticles =
    activeTab === 'All'
      ? WHATS_NEW
      : WHATS_NEW.filter((article) => article.category === activeTab);

  return (
    <section
      id="whats-new"
      className="py-20 lg:py-28 px-6 lg:px-10 max-w-[1320px] mx-auto border-t border-[#2A2722]"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
        <div className="max-w-2xl space-y-4">
          <FadeInBlock>
            <p className="text-xs font-medium text-[#C8A46B] tracking-wide">
              What&apos;s New · Seasonal Openings &amp; Curated Evenings
            </p>
          </FadeInBlock>
          <TextReveal
            as="h2"
            text="Freshly opened suites, winter hearth menus, and courtyard nights."
            className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-[1.12] tracking-tight text-[#F4F1EA] text-balance"
          />
        </div>

        <div
          role="tablist"
          aria-label="Filter updates by topic"
          className="inline-flex flex-wrap items-center gap-1 p-1.5 bg-[#141412] border border-[#2A2722] rounded-lg self-start lg:self-end"
        >
          {NEWS_TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#C8A46B] text-[#0B0B0A]'
                    : 'text-[#B5AFA4] hover:text-[#F4F1EA]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editorial Two-Column Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {filteredArticles.map((article, idx) => (
          <FadeInBlock key={article.id} delay={idx * 0.04}>
            <article className="h-full bg-[#141412] border border-[#2A2722] rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-200 hover:border-[#C8A46B]/45">
              {article.image && (
                <div className="aspect-[16/9] overflow-hidden border-b border-[#2A2722]">
                  <SafeImage
                    src={article.image}
                    alt={article.title}
                    fallbackTitle={article.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  {/* Unboxed Zero-Pill Inline Metadata */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#B5AFA4]">
                    <span className="font-medium text-[#C8A46B]">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{article.dateLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readTime}</span>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-medium text-[#F4F1EA] leading-snug">
                    {article.title}
                  </h3>

                  <p className="text-sm text-[#B5AFA4] leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#2A2722] flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(article)}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#F4F1EA] hover:text-[#C8A46B] transition-colors cursor-pointer"
                  >
                    <span>Read Full Schedule &amp; Details</span>
                    <ArrowRight className="w-4 h-4 text-[#C8A46B]" />
                  </button>
                </div>
              </div>
            </article>
          </FadeInBlock>
        ))}
      </div>

      {/* Slide-Over Editorial Reader Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedArticle(null)}
              className="fixed inset-0 bg-[#0B0B0A]/75 backdrop-blur-xs"
            />

            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label={selectedArticle.title}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-xl bg-[#0B0B0A] h-full overflow-y-auto border-l border-[#2A2722] p-6 sm:p-10 flex flex-col justify-between gap-8"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#2A2722]">
                  <div className="flex items-center gap-2 text-xs text-[#B5AFA4]">
                    <span className="font-medium text-[#C8A46B]">{selectedArticle.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{selectedArticle.dateLabel}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(null)}
                    aria-label="Close update details"
                    className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-[#2A2722] text-[#F4F1EA] hover:bg-[#1C1B18] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {selectedArticle.image && (
                  <div className="aspect-[16/9] rounded-lg overflow-hidden border border-[#2A2722]">
                    <SafeImage
                      src={selectedArticle.image}
                      alt={selectedArticle.title}
                      fallbackTitle={selectedArticle.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#F4F1EA] leading-tight">
                  {selectedArticle.title}
                </h3>

                <div className="space-y-4 text-sm sm:text-base text-[#B5AFA4] leading-relaxed">
                  {selectedArticle.body.map((paragraph, pIdx) => (
                    <p key={pIdx}>{paragraph}</p>
                  ))}
                </div>

                <div className="bg-[#141412] border border-[#2A2722] rounded-lg p-5 space-y-3">
                  <p className="text-xs font-medium text-[#C8A46B]">
                    Key Times &amp; Program Highlights
                  </p>
                  <dl className="divide-y divide-[#2A2722]">
                    {selectedArticle.scheduleOrMenu.map((item) => (
                      <div
                        key={item.label}
                        className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs sm:text-sm"
                      >
                        <dt className="font-medium text-[#F4F1EA]">{item.label}</dt>
                        <dd className="font-mono text-[#B5AFA4] tabular-nums">{item.detail}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              <div className="pt-4 border-t border-[#2A2722] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  className="px-4 py-2.5 text-sm font-medium text-[#B5AFA4] hover:text-[#F4F1EA] cursor-pointer"
                >
                  Back to What&apos;s New
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const spaceId = selectedArticle.linkedSpaceId;
                    const addonId = selectedArticle.linkedAddonId;
                    setSelectedArticle(null);
                    onApplyUpdateAction({ spaceId, addonId });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#0B0B0A] bg-[#C8A46B] hover:bg-[#D8B77F] transition-colors rounded-md cursor-pointer"
                >
                  <span>Include in Stay Estimate</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
