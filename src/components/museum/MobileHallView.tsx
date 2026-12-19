import { useMemo } from 'react';
import { useMuseum } from '../../context/MuseumContext';
import { AmberEcgVessel } from './vessels/AmberEcgVessel';
import { ClocheVessel } from './vessels/ClocheVessel';
import { MessageBottleVessel } from './vessels/MessageBottleVessel';
import { PrismVessel } from './vessels/PrismVessel';
import { TerrariumVessel } from './vessels/TerrariumVessel';
import { TurntableVessel } from './vessels/TurntableVessel';
import { WaterBasinVessel } from './vessels/WaterBasinVessel';

interface MobileHallViewProps {
  onNavigate: (hash: string) => void;
}

function ShelfPlinth({ variant }: { variant: 'walnut' | 'stone' | 'acrylic' }) {
  if (variant === 'walnut') {
    return (
      <div className="relative mx-auto -mt-1.5 h-3.5 w-[86%] rounded-[3px] bg-gradient-to-b from-[#8b5d3b] via-[#71492d] to-[#52341f] shadow-[0_12px_24px_rgba(18,22,17,0.34)]">
        <div className="h-[2px] w-full rounded-t-[3px] bg-[#a87852]/55" />
      </div>
    );
  }
  if (variant === 'stone') {
    return (
      <div className="relative mx-auto -mt-1.5 h-3.5 w-full rounded-[3px] bg-gradient-to-b from-[#ece9e1] via-[#dedad0] to-[#c7c2b7] shadow-[0_12px_26px_rgba(18,22,17,0.28)]">
        <div className="h-[2px] w-full rounded-t-[3px] bg-white/75" />
      </div>
    );
  }
  return (
    <div className="relative mx-auto -mt-1.5 h-3.5 w-full rounded-[3px] border border-white/25 bg-gradient-to-b from-[#b4b6ad]/70 via-[#96988e]/65 to-[#7d8076]/75 shadow-[0_12px_26px_rgba(18,22,17,0.3)] backdrop-blur-md">
      <div className="h-[1px] w-full bg-white/45" />
    </div>
  );
}

/**
 * Responsive Vertical Glass Museum Hall (< 768px, calibrated for 390x844).
 * Never shrinks the 16:9 stage; arranges all 7 interactive glass vessels onto
 * slender walnut, stone, and smoked-acrylic exhibition shelves with generous touch targets.
 */
export function MobileHallView({ onNavigate }: MobileHallViewProps) {
  const { sunProgress } = useMuseum();

  const filterStyle = useMemo(() => {
    if (sunProgress > 0.72) {
      return 'brightness(0.79) saturate(0.92) contrast(1.04)';
    }
    if (sunProgress < 0.34) {
      return 'brightness(1.03) saturate(0.96)';
    }
    return 'brightness(1.01) saturate(1.04)';
  }, [sunProgress]);

  const veilBg = useMemo(() => {
    if (sunProgress > 0.72) {
      return 'linear-gradient(155deg, rgba(24, 40, 72, 0.34) 0%, rgba(16, 26, 48, 0.24) 100%)';
    }
    if (sunProgress < 0.34) {
      return 'linear-gradient(140deg, rgba(255, 240, 224, 0.12) 0%, transparent 65%)';
    }
    return 'linear-gradient(140deg, rgba(255, 220, 156, 0.14) 0%, transparent 65%)';
  }, [sunProgress]);

  return (
    <div
      className="museum-wall-backdrop relative min-h-dvh w-full overflow-x-hidden pb-14"
      style={{ filter: filterStyle, transition: 'filter 0.45s ease' }}
      data-testid="mobile-hall"
    >
      {/* Atmospheric lighting veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-all duration-500"
        style={{ background: veilBg }}
      />

      <main className="relative z-10 mx-auto max-w-[440px] px-5 pt-5">
        {/* Quiet top-left exhibition mark (keeps clear of fixed top-right 2-button HUD) */}
        <header className="mb-5 pr-24">
          <p className="text-[10px] tracking-[0.26em] text-[#ede8dd]/68 uppercase">
            Glass Vessel Hall
          </p>
          <h1 className="font-museum-serif mt-0.5 text-lg font-normal tracking-[0.18em] text-[#f7f3ea]">
            若愚 · 器物展厅
          </h1>
        </header>

        {/* Tier 1: Hero Cloche on Walnut Pedestal */}
        <section className="mb-9 flex flex-col items-center">
          <div className="w-[54%] max-w-[205px]">
            <ClocheVessel isMobile onOpenAbout={() => onNavigate('#/about')} />
          </div>
          <ShelfPlinth variant="walnut" />
        </section>

        {/* Tier 2: Amber ECG + Prism on Floating Stone Shelf */}
        <section className="mb-9">
          <div className="grid grid-cols-12 items-end gap-3 px-2">
            <div className="col-span-7">
              <AmberEcgVessel isMobile onOpenPulse={() => onNavigate('#/pulse')} />
            </div>
            <div className="col-span-5">
              <PrismVessel isMobile onOpenGallery={() => onNavigate('#/gallery')} />
            </div>
          </div>
          <ShelfPlinth variant="stone" />
        </section>

        {/* Tier 3: Water Basin Wind Chimes (full width for comfortable touch sweeping) */}
        <section className="mb-9">
          <div className="mx-auto w-[86%] max-w-[310px]">
            <WaterBasinVessel isMobile onOpenChimes={() => onNavigate('#/chimes')} />
          </div>
          <ShelfPlinth variant="stone" />
        </section>

        {/* Tier 4: Turntable Cloche + Message Bottle on Smoked Acrylic Shelf */}
        <section className="mb-9">
          <div className="grid grid-cols-12 items-end gap-3 px-1">
            <div className="col-span-8">
              <TurntableVessel isMobile onOpenRain={() => onNavigate('#/rain')} />
            </div>
            <div className="col-span-4">
              <MessageBottleVessel isMobile onOpenLetter={() => onNavigate('#/letter')} />
            </div>
          </div>
          <ShelfPlinth variant="acrylic" />
        </section>

        {/* Tier 5: Terrarium Sprout Jar on Lower Smoked Acrylic Ledge */}
        <section className="mb-4 flex flex-col items-center">
          <div className="w-[58%] max-w-[216px]">
            <TerrariumVessel isMobile onOpenNotes={() => onNavigate('#/notes')} />
          </div>
          <ShelfPlinth variant="acrylic" />
        </section>
      </main>
    </div>
  );
}
