import { ArrowRight } from 'lucide-react';
import { DINER_IMAGE, POOL_IMAGE, SERVICES } from '../data/hospitalityData';
import { FadeInBlock, ParallaxFrame, SafeImage, TextReveal } from './MotionPrimitives';

interface ServicesDiningSectionProps {
  onOpenEstimator: () => void;
}

export function ServicesDiningSection({
  onOpenEstimator,
}: ServicesDiningSectionProps) {
  return (
    <section
      id="services"
      className="py-20 lg:py-28 px-6 lg:px-10 max-w-[1320px] mx-auto border-t border-[#2A2722]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left Editorial Column */}
        <div className="lg:col-span-5 space-y-6">
          <FadeInBlock>
            <p className="text-xs font-medium text-[#C8A46B] tracking-wide">
              Five-Star Guest Services &amp; All-Day Dining
            </p>
          </FadeInBlock>
          <TextReveal
            as="h2"
            text="Built for road-trippers arriving at midnight and slow mornings by the hearth."
            className="font-display text-3xl sm:text-4xl font-medium leading-[1.12] tracking-tight text-[#F4F1EA] text-balance"
          />
          <FadeInBlock delay={0.08}>
            <p className="text-base text-[#B5AFA4] leading-relaxed tracking-[0.01em]">
              Every concierge service across our hotel wing and motor court runs without friction—from contactless midnight arrivals and 150kW EV charging bays to hearth breakfast delivered straight to your terrace.
            </p>
          </FadeInBlock>

          {/* Featured Dining Card */}
          <FadeInBlock delay={0.14}>
            <div className="bg-[#141412] border border-[#2A2722] rounded-xl overflow-hidden">
              <div className="aspect-[4/3] overflow-hidden">
                <ParallaxFrame offset={12} className="w-full h-full">
                  <SafeImage
                    src={DINER_IMAGE}
                    alt="Pinehaven Diner and Espresso Bar with green tile bar and marble dining table"
                    fallbackTitle="Pinehaven Diner & Bar"
                    className="w-full h-full object-cover"
                  />
                </ParallaxFrame>
              </div>
              <div className="p-6 space-y-2.5">
                <div className="flex items-center gap-2 text-xs text-[#B5AFA4]">
                  <span className="font-medium text-[#C8A46B]">Dining &amp; Bar</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">07:00 – 23:00 Daily</span>
                </div>
                <h3 className="font-display text-xl font-medium text-[#F4F1EA]">
                  Pinehaven Diner &amp; Natural Wine Bar
                </h3>
                <p className="text-sm text-[#B5AFA4] leading-relaxed">
                  Morning single-origin espresso and sourdough tartines transition seamlessly into wood-hearth dinners and fireside pours.
                </p>
              </div>
            </div>
          </FadeInBlock>
        </div>

        {/* Right Numbered Service Ledger + Courtyard Pool Visual */}
        <div className="lg:col-span-7 space-y-10">
          <div className="divide-y divide-[#2A2722] border-y border-[#2A2722]">
            {SERVICES.map((service, index) => (
              <FadeInBlock key={service.number} delay={index * 0.03}>
                <div className="py-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5 max-w-xl">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="font-mono text-xs font-medium text-[#C8A46B] tabular-nums">
                        {service.number}
                      </span>
                      <h3 className="font-display text-lg sm:text-xl font-medium text-[#F4F1EA]">
                        {service.title}
                      </h3>
                    </div>
                    <p className="text-sm text-[#B5AFA4] leading-relaxed pl-0 sm:pl-7">
                      {service.description}
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0 space-y-1 pl-0 sm:pl-4">
                    <p className="font-mono text-xs font-medium text-[#F4F1EA] tabular-nums">
                      {service.hours}
                    </p>
                    <p className="text-xs text-[#B5AFA4]">
                      {service.availability} · {service.rateNote}
                    </p>
                  </div>
                </div>
              </FadeInBlock>
            ))}
          </div>

          {/* Wide Pool & Courtyard Feature */}
          <FadeInBlock delay={0.1}>
            <div className="relative rounded-xl overflow-hidden border border-[#2A2722] bg-[#141412]">
              <div className="aspect-[16/9] min-h-[280px] overflow-hidden">
                <ParallaxFrame offset={14} className="w-full h-full">
                  <SafeImage
                    src={POOL_IMAGE}
                    alt="Heated saltwater courtyard pool surrounded by travertine stone deck and cedar pergola"
                    fallbackTitle="Heated Courtyard Pool"
                    className="w-full h-full object-cover"
                  />
                </ParallaxFrame>
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B0B0A]/94 via-[#0B0B0A]/45 to-transparent pointer-events-none"
              />
              <div className="relative sm:absolute sm:bottom-0 sm:inset-x-0 p-6 sm:p-8 bg-[#0B0B0A]/90 sm:bg-transparent flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1.5 max-w-lg">
                  <p className="text-xs font-mono text-[#C8A46B] tabular-nums">
                    84°F Saltwater Courtyard · Open 06:30 – 22:00
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl font-medium text-[#F4F1EA]">
                    Central Courtyard, Cedar Pergola &amp; Fire Circle
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onOpenEstimator}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#0B0B0A] bg-[#C8A46B] hover:bg-[#D8B77F] transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-end"
                >
                  <span>Customize Stay Add-ons</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </FadeInBlock>
        </div>
      </div>
    </section>
  );
}
