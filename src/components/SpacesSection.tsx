import { useState } from 'react';
import { ArrowUpRight, Box, Check } from 'lucide-react';
import { SPACES, SpaceCategory, SpaceItem } from '../data/hospitalityData';
import { ArchitecturalPlan3D } from './ArchitecturalPlan3D';
import { FadeInBlock, ParallaxFrame, SafeImage, TextReveal } from './MotionPrimitives';

interface SpacesSectionProps {
  selectedSpaceId: string;
  onEstimateSpace: (spaceId: string) => void;
}

type FilterTab = 'all' | SpaceCategory;

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All Spaces' },
  { id: 'hotel', label: 'Hotel Suites' },
  { id: 'motel', label: 'Motel Rooms' },
  { id: 'events', label: 'Event Venues' },
];

function SpatialShowcaseSurface({
  space,
  onInspect3D,
}: {
  space: SpaceItem;
  onInspect3D: (id: string) => void;
}) {
  return (
    <div className="w-full h-full bg-[#1C1B18] border-b border-[#2A2722] p-6 sm:p-7 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-4 text-xs font-mono tabular-nums text-[#C8A46B]">
        <span>{space.code.toUpperCase()} · {space.wing.toUpperCase()}</span>
        <span>{space.sqft} SQ FT</span>
      </div>

      <div className="my-auto py-4 space-y-2.5">
        <p className="font-display text-2xl sm:text-3xl font-medium text-[#F4F1EA] leading-tight">
          {space.name}
        </p>
        <p className="text-sm text-[#B5AFA4] leading-relaxed">
          {space.bedOrLayout} · Private acoustic glazing · Curated 5-star residence specifications.
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#2A2722]">
        <span className="text-xs text-[#B5AFA4]">Interactive cutaway available</span>
        <button
          type="button"
          onClick={() => onInspect3D(space.id)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C8A46B] hover:text-[#D8B77F] transition-colors cursor-pointer"
        >
          <Box className="w-3.5 h-3.5" />
          <span>Inspect in 3D Plan</span>
        </button>
      </div>
    </div>
  );
}

export function SpacesSection({
  selectedSpaceId,
  onEstimateSpace,
}: SpacesSectionProps) {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [planSpaceId, setPlanSpaceId] = useState<string>(SPACES[0].id);

  const visibleSpaces =
    filter === 'all'
      ? SPACES
      : SPACES.filter((item) => item.category === filter);

  const handleInspect3D = (spaceId: string) => {
    setPlanSpaceId(spaceId);
    const el = document.getElementById('spatial-plan-3d');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <section
      id="spaces"
      className="py-20 lg:py-28 px-6 lg:px-10 max-w-[1320px] mx-auto border-t border-[#2A2722]"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
        <div className="max-w-2xl space-y-4">
          <FadeInBlock>
            <p className="text-xs font-medium text-[#C8A46B] tracking-wide">
              Suites, Motor Bays &amp; Private Pavilions
            </p>
          </FadeInBlock>
          <TextReveal
            as="h2"
            text="Every suite, drive-up bay, and gathering pavilion sculpted around light."
            className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-[1.12] tracking-tight text-[#F4F1EA] text-balance"
          />
        </div>

        {/* Functional Segmented Filter Controls */}
        <div
          role="tablist"
          aria-label="Filter spaces by category"
          className="inline-flex flex-wrap items-center gap-1 p-1.5 bg-[#141412] border border-[#2A2722] rounded-lg self-start lg:self-end"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#C8A46B] text-[#0B0B0A]'
                    : 'text-[#B5AFA4] hover:text-[#F4F1EA]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Asymmetric Architectural Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
        {visibleSpaces.map((space, idx) => {
          const isFeatured = filter === 'all' && idx === 0;
          const isSelected = selectedSpaceId === space.id;

          return (
            <FadeInBlock
              key={space.id}
              delay={idx * 0.04}
              className={isFeatured ? 'md:col-span-2 lg:col-span-2' : ''}
            >
              <article
                className={`group h-full flex flex-col bg-[#141412] border rounded-xl overflow-hidden transition-colors duration-200 ${
                  isSelected
                    ? 'border-[#C8A46B]'
                    : 'border-[#2A2722] hover:border-[#C8A46B]/45'
                }`}
              >
                <div
                  className={`relative overflow-hidden ${
                    isFeatured ? 'aspect-[16/9]' : 'aspect-[4/3]'
                  }`}
                >
                  {space.image ? (
                    <ParallaxFrame offset={12} className="w-full h-full">
                      <SafeImage
                        src={space.image}
                        alt={`${space.name} at Pinehaven Hotel & Motor Lodge`}
                        fallbackTitle={space.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </ParallaxFrame>
                  ) : (
                    <SpatialShowcaseSurface
                      space={space}
                      onInspect3D={handleInspect3D}
                    />
                  )}
                </div>

                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    {/* Zero-Pill Inline Metadata */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#B5AFA4]">
                      <span className="font-medium text-[#C8A46B]">{space.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{space.sqft} sq ft</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">Up to {space.maxGuests} guests</span>
                    </div>

                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-xl sm:text-2xl font-medium text-[#F4F1EA]">
                        {space.name}
                      </h3>
                      <p className="font-mono tabular-nums text-sm sm:text-base font-medium text-[#C8A46B] whitespace-nowrap shrink-0">
                        ${space.rate}
                        <span className="text-xs text-[#B5AFA4]">/{space.rateUnit}</span>
                      </p>
                    </div>

                    <p className="text-sm text-[#B5AFA4] leading-relaxed tracking-[0.01em]">
                      {space.summary}
                    </p>

                    <ul className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#E4DFD5]">
                      {space.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#C8A46B] shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-[#2A2722] flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleInspect3D(space.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B5AFA4] hover:text-[#C8A46B] transition-colors cursor-pointer"
                    >
                      <Box className="w-3.5 h-3.5" />
                      <span>View 3D Plan</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onEstimateSpace(space.id)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-[#C8A46B] text-[#0B0B0A]'
                          : 'bg-[#1C1B18] text-[#F4F1EA] border border-[#2A2722] hover:border-[#C8A46B] hover:text-[#C8A46B]'
                      }`}
                    >
                      <span>{isSelected ? 'Selected in Estimator' : 'Estimate This Space'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            </FadeInBlock>
          );
        })}
      </div>

      {/* Interactive 3D Architectural Plan Explorer */}
      <ArchitecturalPlan3D
        activeSpaceId={planSpaceId}
        onSelectSpace={setPlanSpaceId}
        onEstimateSpace={onEstimateSpace}
      />
    </section>
  );
}
