import { ArrowRight, ArrowDownRight } from 'lucide-react';
import { BookingDraft, HERO_IMAGE, SPACES } from '../data/hospitalityData';
import { FadeInBlock, ParallaxFrame, SafeImage, TextReveal } from './MotionPrimitives';

interface HeroSectionProps {
  draft: BookingDraft;
  onUpdateDraft: (patch: Partial<BookingDraft>) => void;
  onOpenEstimator: () => void;
}

export function HeroSection({
  draft,
  onUpdateDraft,
  onOpenEstimator,
}: HeroSectionProps) {
  return (
    <section id="top" className="pt-6 pb-16 lg:pb-24 px-6 lg:px-10 max-w-[1320px] mx-auto">
      {/* Main Architectural 16:9 Hero Frame */}
      <div className="relative rounded-xl overflow-hidden bg-[#141412] border border-[#2A2722] min-h-[540px] lg:min-h-[640px] flex items-end">
        <ParallaxFrame offset={20} className="absolute inset-0 w-full h-full">
          <SafeImage
            src={HERO_IMAGE}
            alt="Pinehaven Hotel and Motor Lodge exterior illuminated at twilight with pine courtyard and limestone facade"
            fallbackTitle="Pinehaven Hotel & Motor Lodge"
            priority
            className="w-full h-full object-cover object-center"
          />
        </ParallaxFrame>

        {/* Measured WCAG Scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B0B0A]/94 via-[#0B0B0A]/52 to-[#0B0B0A]/25 pointer-events-none"
        />

        <div className="relative z-10 w-full p-7 sm:p-10 lg:p-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-5">
            <FadeInBlock immediate delay={0.05}>
              <p className="text-xs sm:text-sm font-medium text-[#C8A46B] tracking-wide">
                Five-Star Sanctuary · Pinehaven Hotel &amp; Motor Lodge · Highway 9
              </p>
            </FadeInBlock>

            <TextReveal
              as="h1"
              immediate
              delay={0.12}
              text="Five-star quietude meets effortless roadside arrival."
              className="font-display text-[clamp(2.25rem,4.5vw,4.1rem)] font-medium leading-[1.06] tracking-tight text-[#F4F1EA] text-balance"
            />

            <FadeInBlock immediate delay={0.28}>
              <p className="text-base sm:text-lg text-[#E4DFD5] max-w-xl leading-relaxed tracking-[0.01em]">
                Thirty architectural residences split between limestone penthouse suites and private drive-up motor bays, anchored by hearth dining, a glass pavilion, and heated saltwater courtyard.
              </p>
            </FadeInBlock>
          </div>

          <FadeInBlock immediate delay={0.34} className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onOpenEstimator}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium text-[#0B0B0A] bg-[#C8A46B] hover:bg-[#D8B77F] transition-colors duration-200 rounded-md cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F1EA]"
            >
              <span>Reserve &amp; Estimate</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="#spatial-plan-3d"
              className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-[#F4F1EA] bg-[#141412]/80 border border-[#C8A46B]/45 hover:border-[#C8A46B] hover:bg-[#1C1B18] transition-colors duration-200 rounded-md whitespace-nowrap shrink-0"
            >
              <span>Inspect 3D Plan</span>
              <ArrowDownRight className="w-4 h-4 text-[#C8A46B]" />
            </a>
          </FadeInBlock>
        </div>
      </div>

      {/* Full-Width 4-Column Quick Availability Strip */}
      <FadeInBlock immediate delay={0.4}>
        <div className="mt-6 bg-[#141412] border border-[#2A2722] rounded-xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-[#B5AFA4]">Check-in Date</span>
            <input
              type="date"
              value={draft.checkIn}
              onChange={(e) => onUpdateDraft({ checkIn: e.target.value })}
              className="w-full h-11 px-3.5 bg-[#0B0B0A] border border-[#2A2722] rounded-md text-sm font-mono tabular-nums text-[#F4F1EA] focus:outline-none focus:border-[#C8A46B]"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-[#B5AFA4]">Check-out Date</span>
            <input
              type="date"
              value={draft.checkOut}
              onChange={(e) => onUpdateDraft({ checkOut: e.target.value })}
              className="w-full h-11 px-3.5 bg-[#0B0B0A] border border-[#2A2722] rounded-md text-sm font-mono tabular-nums text-[#F4F1EA] focus:outline-none focus:border-[#C8A46B]"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-[#B5AFA4]">Preferred Suite or Venue</span>
            <select
              value={draft.spaceId}
              onChange={(e) => onUpdateDraft({ spaceId: e.target.value })}
              className="w-full h-11 px-3.5 bg-[#0B0B0A] border border-[#2A2722] rounded-md text-sm text-[#F4F1EA] focus:outline-none focus:border-[#C8A46B]"
            >
              {SPACES.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name} (${space.rate}/{space.rateUnit})
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={onOpenEstimator}
            className="w-full h-11 px-5 text-sm font-medium text-[#0B0B0A] bg-[#C8A46B] hover:bg-[#D8B77F] transition-colors duration-200 rounded-md cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
          >
            <span>Estimate Stay &amp; Rates</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </FadeInBlock>
    </section>
  );
}
