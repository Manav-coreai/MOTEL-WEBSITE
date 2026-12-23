import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import {
  BookingDraft,
  SPACES,
  formatLocalDateInput,
} from './data/hospitalityData';
import { ScrollProgressLine } from './components/MotionPrimitives';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { SpacesSection } from './components/SpacesSection';
import { ServicesDiningSection } from './components/ServicesDiningSection';
import { WhatsNewSection } from './components/WhatsNewSection';
import { BookingEstimator } from './components/BookingEstimator';
import { Footer } from './components/Footer';

export default function App() {
  const [draft, setDraft] = useState<BookingDraft>({
    checkIn: formatLocalDateInput(2),
    checkOut: formatLocalDateInput(5),
    adults: 2,
    children: 0,
    spaceId: SPACES[0].id,
    addonIds: ['farmhouse-breakfast'],
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleUpdateDraft = (patch: Partial<BookingDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const handleEstimateSpace = (spaceId: string) => {
    const space = SPACES.find((s) => s.id === spaceId);
    setDraft((prev) => {
      const nextAdults = space
        ? Math.min(prev.adults, space.maxGuests)
        : prev.adults;
      const nextChildren = space
        ? Math.min(prev.children, Math.max(0, space.maxGuests - nextAdults))
        : prev.children;
      return {
        ...prev,
        spaceId,
        adults: Math.max(1, nextAdults),
        children: nextChildren,
      };
    });
    setIsDrawerOpen(true);
  };

  const handleApplyUpdateAction = ({
    spaceId,
    addonId,
  }: {
    spaceId?: string;
    addonId?: string;
  }) => {
    setDraft((prev) => ({
      ...prev,
      spaceId: spaceId ?? prev.spaceId,
      addonIds:
        addonId && !prev.addonIds.includes(addonId)
          ? [...prev.addonIds, addonId]
          : prev.addonIds,
    }));
    setIsDrawerOpen(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#0B0B0A] text-[#F4F1EA] flex flex-col">
        <ScrollProgressLine />
        <Navbar onOpenEstimator={() => setIsDrawerOpen(true)} />

        <main className="flex-1">
          <HeroSection
            draft={draft}
            onUpdateDraft={handleUpdateDraft}
            onOpenEstimator={() => setIsDrawerOpen(true)}
          />

          <SpacesSection
            selectedSpaceId={draft.spaceId}
            onEstimateSpace={handleEstimateSpace}
          />

          <ServicesDiningSection
            onOpenEstimator={() => setIsDrawerOpen(true)}
          />

          <WhatsNewSection onApplyUpdateAction={handleApplyUpdateAction} />

          <BookingEstimator
            draft={draft}
            onUpdateDraft={handleUpdateDraft}
            isDrawerOpen={isDrawerOpen}
            onCloseDrawer={() => setIsDrawerOpen(false)}
          />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
