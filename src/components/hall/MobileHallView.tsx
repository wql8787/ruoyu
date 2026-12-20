import { ArrowUpRight } from 'lucide-react';
import { useMuseum } from '../../context/MuseumContext';
import { AmberEcgVessel } from '../vessels/AmberEcgVessel';
import { ClocheVessel } from '../vessels/ClocheVessel';
import { MessageBottleVessel } from '../vessels/MessageBottleVessel';
import { PrismVessel } from '../vessels/PrismVessel';
import { TerrariumVessel } from '../vessels/TerrariumVessel';
import { TurntableVessel } from '../vessels/TurntableVessel';
import { WaterBasinVessel } from '../vessels/WaterBasinVessel';

interface MobileHallViewProps {
  onNavigate: (hash: string) => void;
}

/**
 * Cohesive matte warm walnut and deep smoked sage-stone shelves
 * that respond to light.stageBgFilter without dimming vessel emissives.
 */
function ShelfPlinth({
  variant,
  filter,
  amberSplash = 0,
}: {
  variant: 'walnut' | 'smoked-stone';
  filter: string;
  amberSplash?: number;
}) {
  return (
    <div className="relative z-[1] mx-auto -mt-1.5 w-full">
      {variant === 'walnut' ? (
        <div
          className="relative h-3.5 w-full rounded-[3px] bg-gradient-to-b from-[#7a5234] via-[#5e3d25] to-[#442b19] shadow-[0_12px_24px_rgba(16,20,15,0.38)] transition-[filter] duration-500"
          style={{ filter }}
        >
          <div className="h-[1.5px] w-full rounded-t-[3px] bg-[#a67c56]/48" />
        </div>
      ) : (
        <div
          className="relative h-3.5 w-full rounded-[3px] border border-white/12 bg-gradient-to-b from-[#555a50] via-[#454a41] to-[#363b33] shadow-[0_12px_26px_rgba(14,18,13,0.36)] transition-[filter] duration-500"
          style={{ filter }}
        >
          <div className="h-[1.5px] w-full rounded-t-[3px] bg-[#9ea496]/34" />
        </div>
      )}

      {/* Optional warm amber spill onto the smoked-stone shelf under 02_amber_ecg at night */}
      {amberSplash > 0.04 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 left-[4%] h-6 w-[74%] rounded-full transition-opacity duration-200"
          style={{
            opacity: `calc(${amberSplash.toFixed(3)} * (0.84 + var(--amber-pulse, 0) * 0.22))`,
            mixBlendMode: 'screen',
            background:
              'radial-gradient(ellipse 68% 58% at 38% 50%, rgba(255, 180, 82, 0.56) 0%, rgba(236, 138, 44, 0.2) 52%, transparent 82%)',
            filter: 'blur(6px)',
          }}
        />
      )}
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
 * Fully synchronized with unified lightPhysics:
 * - Background wall & shelves receive stageBgFilter while emissive layers stay luminous.
 * - Nighttime: prism rainbow strictly 0, amber ECG warm night-lamp spills onto Tier 2 shelf
 *   and prism left facet, turntable playing pilot LED glows, terrarium sprout folds to sleep,
 *   water basin uses physical pendulum bars & cool silver ripples.
 */
export function MobileHallView({ onNavigate }: MobileHallViewProps) {
  const { light } = useMuseum();
  const nf = light.nightFactor;
  const df = light.duskFactor;
  const { r: ar, g: ag, b: ab } = light.ambientRgb;
  const amberSplash = Math.max(0, light.amberNightLampStrength - 0.16);

  const headerBg =
    nf > 0.55
      ? 'linear-gradient(180deg, rgba(24, 32, 44, 0.94) 0%, rgba(26, 36, 48, 0.78) 62%, rgba(26, 36, 48, 0) 100%)'
      : df > 0.35
        ? 'linear-gradient(180deg, rgba(84, 72, 62, 0.94) 0%, rgba(88, 76, 65, 0.78) 62%, rgba(88, 76, 65, 0) 100%)'
        : 'linear-gradient(180deg, rgba(93, 97, 86, 0.94) 0%, rgba(96, 100, 89, 0.78) 62%, rgba(96, 100, 89, 0) 100%)';

  return (
    <div
      className="relative min-h-dvh w-full overflow-x-hidden pb-14"
      data-testid="mobile-hall"
      data-light-phase={light.phase}
      data-night-factor={nf.toFixed(3)}
    >
      {/* Dedicated background wall layer covering entire scroll height (zero fixed-height seam!) */}
      <div
        aria-hidden="true"
        className="museum-wall-backdrop pointer-events-none absolute inset-0 z-0 transition-[filter] duration-500 ease-out"
        style={{ filter: light.stageBgFilter }}
      />

      {/* Atmospheric lighting veil covering full scroll height (soft pale blue moonlight at night) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] transition-all duration-500"
        style={{
          background:
            nf > 0.3
              ? `radial-gradient(ellipse 95% 55% at 24% 8%, rgba(124, 168, 224, ${(nf * 0.24).toFixed(3)}) 0%, rgba(20, 32, 54, ${(nf * 0.34).toFixed(3)}) 58%, rgba(12, 18, 32, ${(nf * 0.4).toFixed(3)}) 100%)`
              : `linear-gradient(142deg, rgba(${ar}, ${ag}, ${ab}, ${(0.12 + df * 0.14).toFixed(3)}) 0%, transparent 66%)`,
        }}
      />

      {/* Sticky adaptive top header keeps title crisp & prevents HUD scroll clash */}
      <header
        className="sticky top-0 z-30 mx-auto w-full max-w-[440px] px-5 pt-4 pb-5 transition-colors duration-500"
        style={{ background: headerBg }}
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
          <div className="relative z-10 w-[54%] max-w-[205px]">
            <ClocheVessel isMobile onOpenAbout={() => onNavigate('#/about')} />
          </div>
          <div className="w-[86%]">
            <ShelfPlinth variant="walnut" filter={light.stageBgFilter} />
          </div>
          <div className="mt-3 flex justify-center">
            <ShelfCaptionTag label="若愚" onClick={() => onNavigate('#/about')} />
          </div>
        </section>

        {/* Tier 2: Amber ECG + Prism on Deep Smoked Sage-Stone Shelf (with night light coupling) */}
        <section className="relative mb-10">
          {amberSplash > 0.04 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-4 -top-6 bottom-6 z-0 transition-opacity duration-200"
              style={{
                opacity: `calc(${amberSplash.toFixed(3)} * (0.82 + var(--amber-pulse, 0) * 0.22))`,
                mixBlendMode: 'screen',
                background:
                  'radial-gradient(ellipse 62% 58% at 34% 58%, rgba(255, 174, 72, 0.36) 0%, rgba(232, 130, 40, 0.14) 52%, transparent 82%)',
                filter: 'blur(16px)',
              }}
            />
          )}
          <div className="relative z-10 grid grid-cols-12 items-end gap-3 px-2">
            <div className="col-span-7">
              <AmberEcgVessel isMobile onOpenPulse={() => onNavigate('#/pulse')} />
            </div>
            <div className="col-span-5">
              <PrismVessel isMobile onOpenGallery={() => onNavigate('#/gallery')} />
            </div>
          </div>
          <ShelfPlinth
            variant="smoked-stone"
            filter={light.stageBgFilter}
            amberSplash={amberSplash}
          />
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
          <div className="relative z-10 mx-auto w-[86%] max-w-[310px]">
            <WaterBasinVessel isMobile onOpenChimes={() => onNavigate('#/chimes')} />
          </div>
          <ShelfPlinth variant="smoked-stone" filter={light.stageBgFilter} />
          <div className="mt-3 flex justify-center">
            <ShelfCaptionTag label="水琴" onClick={() => onNavigate('#/chimes')} />
          </div>
        </section>

        {/* Tier 4: Turntable Cloche + Message Bottle on Matte Walnut Shelf */}
        <section className="mb-10">
          <div className="relative z-10 grid grid-cols-12 items-end gap-3 px-1">
            <div className="col-span-8">
              <TurntableVessel isMobile onOpenRain={() => onNavigate('#/rain')} />
            </div>
            <div className="col-span-4">
              <MessageBottleVessel isMobile onOpenLetter={() => onNavigate('#/letter')} />
            </div>
          </div>
          <ShelfPlinth variant="walnut" filter={light.stageBgFilter} />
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
          <div className="relative z-10 w-[60%] max-w-[224px]">
            <TerrariumVessel isMobile onOpenNotes={() => onNavigate('#/notes')} />
          </div>
          <ShelfPlinth variant="smoked-stone" filter={light.stageBgFilter} />
          <div className="mt-3 flex justify-center">
            <ShelfCaptionTag label="慢写" onClick={() => onNavigate('#/notes')} />
          </div>
        </section>
      </main>
    </div>
  );
}
