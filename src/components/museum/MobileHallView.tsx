import { useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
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

/**
 * Cohesive matte warm walnut and deep smoked sage-stone shelves
 * (zero glaring white edges, echoing the desktop museum palette).
 */
function ShelfPlinth({ variant }: { variant: 'walnut' | 'smoked-stone' }) {
  if (variant === 'walnut') {
    return (
      <div className="relative mx-auto -mt-1.5 h-3.5 w-full rounded-[3px] bg-gradient-to-b from-[#7a5234] via-[#5e3d25] to-[#442b19] shadow-[0_12px_24px_rgba(16,20,15,0.38)]">
        <div className="h-[1.5px] w-full rounded-t-[3px] bg-[#a67c56]/48" />
      </div>
    );
  }
  return (
    <div className="relative mx-auto -mt-1.5 h-3.5 w-full rounded-[3px] border border-white/12 bg-gradient-to-b from-[#555a50] via-[#454a41] to-[#363b33] shadow-[0_12px_26px_rgba(14,18,13,0.36)]">
      <div className="h-[1.5px] w-full rounded-t-[3px] bg-[#9ea496]/34" />
    </div>
  );
}

function ShelfCaptionTag({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/16 bg-[#20241f]/44 px-3.5 py-1 text-[11px] font-light tracking-[0.22em] text-[#f5f0e6] backdrop-blur-md transition-colors hover:border-white/34 hover:bg-[#20241f]/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e6cfa3]/70"
      aria-label={`进入 ${label}`}
    >
      <span className="font-museum-serif">{label}</span>
      <ArrowUpRight className="h-3 w-3 opacity-80" strokeWidth={1.5} />
    </button>
  );
}

/**
 * Responsive Vertical Glass Museum Hall (< 768px, calibrated for 390x844).
 * - Gentle fixed sage-green fading top header veil keeps HUD clean while scrolling.
 * - Cohesive matte warm walnut & deep smoked sage-stone shelves.
 * - All 7 vessel labels placed cleanly below each shelf plank, never obstructing glass silhouettes.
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

      {/* Sticky sage-green fading top header keeps title crisp & prevents HUD scroll clash */}
      <header
        className="sticky top-0 z-30 mx-auto w-full max-w-[440px] px-5 pt-4 pb-5"
        style={{
          background:
            'linear-gradient(180deg, rgba(93, 97, 86, 0.94) 0%, rgba(96, 100, 89, 0.78) 62%, rgba(96, 100, 89, 0) 100%)',
        }}
      >
        <div className="pr-24">
          <p className="text-[10px] tracking-[0.26em] text-[#ede8dd]/76 uppercase">
            Glass Vessel Hall
          </p>
          <h1 className="font-museum-serif mt-0.5 text-lg font-normal tracking-[0.18em] text-[#f7f3ea]">
            若愚 · 器物展厅
          </h1>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[440px] px-5 pt-1">

        {/* Tier 1: Hero Cloche on Matte Warm Walnut Pedestal */}
        <section className="mb-10 flex flex-col items-center">
          <div className="w-[54%] max-w-[205px]">
            <ClocheVessel isMobile onOpenAbout={() => onNavigate('#/about')} />
          </div>
          <div className="w-[86%]">
            <ShelfPlinth variant="walnut" />
          </div>
          <div className="mt-3 flex justify-center">
            <ShelfCaptionTag label="若愚" onClick={() => onNavigate('#/about')} />
          </div>
        </section>

        {/* Tier 2: Amber ECG + Prism on Deep Smoked Sage-Stone Shelf */}
        <section className="mb-10">
          <div className="grid grid-cols-12 items-end gap-3 px-2">
            <div className="col-span-7">
              <AmberEcgVessel isMobile onOpenPulse={() => onNavigate('#/pulse')} />
            </div>
            <div className="col-span-5">
              <PrismVessel isMobile onOpenGallery={() => onNavigate('#/gallery')} />
            </div>
          </div>
          <ShelfPlinth variant="smoked-stone" />
          <div className="mt-3 grid grid-cols-12 gap-3 px-2">
            <div className="col-span-7 flex justify-center">
              <ShelfCaptionTag label="脉搏" onClick={() => onNavigate('#/pulse')} />
            </div>
            <div className="col-span-5 flex justify-center">
              <ShelfCaptionTag label="画廊" onClick={() => onNavigate('#/gallery')} />
            </div>
          </div>
        </section>

        {/* Tier 3: Water Basin Wind Chimes (full width for comfortable touch sweeping) */}
        <section className="mb-10">
          <div className="mx-auto w-[86%] max-w-[310px]">
            <WaterBasinVessel isMobile onOpenChimes={() => onNavigate('#/chimes')} />
          </div>
          <ShelfPlinth variant="smoked-stone" />
          <div className="mt-3 flex justify-center">
            <ShelfCaptionTag label="水琴" onClick={() => onNavigate('#/chimes')} />
          </div>
        </section>

        {/* Tier 4: Turntable Cloche + Message Bottle on Matte Walnut Shelf */}
        <section className="mb-10">
          <div className="grid grid-cols-12 items-end gap-3 px-1">
            <div className="col-span-8">
              <TurntableVessel isMobile onOpenRain={() => onNavigate('#/rain')} />
            </div>
            <div className="col-span-4">
              <MessageBottleVessel isMobile onOpenLetter={() => onNavigate('#/letter')} />
            </div>
          </div>
          <ShelfPlinth variant="walnut" />
          <div className="mt-3 grid grid-cols-12 gap-3 px-1">
            <div className="col-span-8 flex justify-center">
              <ShelfCaptionTag label="听音" onClick={() => onNavigate('#/rain')} />
            </div>
            <div className="col-span-4 flex justify-center">
              <ShelfCaptionTag label="寄信" onClick={() => onNavigate('#/letter')} />
            </div>
          </div>
        </section>

        {/* Tier 5: Terrarium Sprout Jar on Lower Deep Smoked Sage-Stone Ledge */}
        <section className="mb-4 flex flex-col items-center">
          <div className="w-[60%] max-w-[224px]">
            <TerrariumVessel isMobile onOpenNotes={() => onNavigate('#/notes')} />
          </div>
          <ShelfPlinth variant="smoked-stone" />
          <div className="mt-3 flex justify-center">
            <ShelfCaptionTag label="慢写" onClick={() => onNavigate('#/notes')} />
          </div>
        </section>
      </main>
    </div>
  );
}
