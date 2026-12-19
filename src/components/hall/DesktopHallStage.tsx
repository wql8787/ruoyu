import React, { useRef } from 'react';
import { useMuseum } from '../../context/MuseumContext';
import { SunbeamDustCanvas } from './SunbeamDustCanvas';
import { AmberEcgVessel } from '../vessels/AmberEcgVessel';
import { ClocheVessel } from '../vessels/ClocheVessel';
import { MessageBottleVessel } from '../vessels/MessageBottleVessel';
import { PrismVessel } from '../vessels/PrismVessel';
import { TerrariumVessel } from '../vessels/TerrariumVessel';
import { TurntableVessel } from '../vessels/TurntableVessel';
import { WaterBasinVessel } from '../vessels/WaterBasinVessel';

interface DesktopHallStageProps {
  onNavigate: (hash: string) => void;
}

/**
 * Desktop 16:9 Interactive Glass Museum Stage (>= 768px).
 * Layered optical rendering architecture:
 *   Layer 0: Surround + stage-bg.webp (filtered by light.stageBgFilter)
 *   Layer 1: Secondary Wall & Plinth Illumination (daytime directional wash +
 *            nighttime amber light bleeding from 02_amber_ecg onto wall, stone shelf,
 *            neighboring 03_prism left side, and 06_message_bottle bridge)
 *   Layer 2: 7 Glass Vessels (each separates inherent WebP filter from emissive overlays)
 *   Layer 3: SunbeamDustCanvas (daytime sunbeam shaft, dust motes, night cursor micro-refraction)
 */
export function DesktopHallStage({ onNavigate }: DesktopHallStageProps) {
  const { light } = useMuseum();
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointerRef.current = {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
      active: true,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const nf = light.nightFactor;
  const df = light.duskFactor;
  const bleedStrength = Math.max(0, light.amberNightLampStrength - 0.14);
  const { r: ar, g: ag, b: ab } = light.ambientRgb;

  return (
    <div
      className="relative flex h-dvh w-screen items-center justify-center overflow-hidden"
      data-light-phase={light.phase}
      data-night-factor={nf.toFixed(3)}
      data-direct-sun={light.directSunStrength.toFixed(3)}
    >
      {/* Seamless matte wall surround — filtered strictly on background layer (never dimming emissives!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-[filter] duration-500 ease-out"
        style={{
          background:
            'linear-gradient(90deg, #5d5e51 0%, #7d7f71 22%, #9a998b 33%, #787b6d 56%, #666a5e 82%, #63665a 100%)',
          filter: light.stageBgFilter,
        }}
      />

      {/* Seamless bottom plinth continuation when viewport is taller than 16:9 (e.g. 1440x900) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[12dvh] transition-[filter] duration-500 ease-out"
        style={{
          background:
            'linear-gradient(90deg, #d7d2ca 0%, #cfc9c0 49.8%, #57594e 50.1%, #57594e 69.5%, #7d7c73 70%, #737269 100%)',
          filter: light.stageBgFilter,
        }}
      />

      {/* Ambient atmospheric color-temperature surround tint (matches stage interior seamlessly top & bottom) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] transition-all duration-500"
        style={{
          background:
            nf > 0.3
              ? `radial-gradient(ellipse 68% 62% at 18% 12%, rgba(122, 166, 224, ${(nf * 0.22).toFixed(3)}) 0%, rgba(28, 46, 78, ${(nf * 0.28).toFixed(3)}) 56%, rgba(12, 20, 36, ${(nf * 0.36).toFixed(3)}) 100%)`
              : `radial-gradient(ellipse 90% 80% at 28% 14%, rgba(${ar}, ${ag}, ${ab}, ${(0.14 + df * 0.14).toFixed(3)}), transparent 76%)`,
        }}
      />

      {/* 16:9 coordinated exhibition stage fitting cleanly inside 100vw x 100dvh */}
      <main
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        aria-label="玻璃器皿互动展厅"
        className="relative z-10 aspect-[16/9] w-[min(100vw,177.7778dvh)] max-h-dvh max-w-full overflow-hidden"
        data-testid="desktop-stage"
      >
        {/* Layer 0: Base empty plinth exhibition room with dedicated background light filter */}
        <img
          src="./assets/museum/stage-bg.webp"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover transition-[filter] duration-500 ease-out select-none"
          style={{ filter: light.stageBgFilter }}
        />

        {/* Layer 1: Dynamic Secondary Wall & Plinth Illumination (above stage-bg, below all 7 vessels) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[6]">
          {/* Subtle atmospheric temperature glaze on wall (dusk tangerine / night pale blue moonlight) */}
          <div
            className="absolute inset-0 transition-all duration-500"
            style={{
              background:
                nf > 0.3
                  ? `radial-gradient(ellipse 64% 58% at 18% 12%, rgba(122, 166, 224, ${(nf * 0.22).toFixed(3)}) 0%, rgba(28, 46, 78, ${(nf * 0.28).toFixed(3)}) 56%, rgba(12, 20, 36, ${(nf * 0.34).toFixed(3)}) 100%)`
                  : `linear-gradient(132deg, rgba(${ar}, ${ag}, ${ab}, ${(0.1 + df * 0.16).toFixed(3)}) 0%, transparent 65%)`,
            }}
          />

          {/* Neighbor Light Bleeding from 02_amber_ecg onto back wall, stone shelf, 03_prism left edge, and 06_message_bottle bridge */}
          {bleedStrength > 0.02 && (
            <div
              data-testid="amber-light-bleed"
              className="absolute inset-0 transition-opacity duration-200"
              style={{
                opacity: `calc(${Math.min(1, bleedStrength * 1.15).toFixed(3)} * (0.84 + var(--amber-pulse, 0) * 0.22))`,
                mixBlendMode: 'screen',
              }}
            >
              {/* 1. Back grey-green wall warm amber radiosity behind 02_amber_ecg */}
              <div
                className="absolute"
                style={{
                  left: '44%',
                  top: '14%',
                  width: '32%',
                  height: '44%',
                  background:
                    'radial-gradient(ellipse 56% 52% at 46% 54%, rgba(255, 168, 68, 0.44) 0%, rgba(232, 128, 38, 0.2) 45%, transparent 78%)',
                  filter: 'blur(18px)',
                }}
              />
              {/* 2. Stone floating shelf surface illumination directly under 02_amber_ecg & spilling right toward 03_prism */}
              <div
                className="absolute"
                style={{
                  left: '48%',
                  top: '39%',
                  width: '33%',
                  height: '12%',
                  background:
                    'radial-gradient(ellipse 64% 56% at 34% 46%, rgba(255, 186, 88, 0.52) 0%, rgba(242, 142, 46, 0.26) 46%, rgba(226, 122, 34, 0.08) 76%, transparent 94%)',
                  filter: 'blur(10px)',
                }}
              />
              {/* 3. Subtle downward warm spillover grazing the mid-right acrylic shelf & 06_message_bottle top */}
              <div
                className="absolute"
                style={{
                  left: '58%',
                  top: '46%',
                  width: '18%',
                  height: '24%',
                  background:
                    'radial-gradient(ellipse 54% 56% at 50% 42%, rgba(252, 174, 78, 0.26) 0%, rgba(226, 132, 44, 0.09) 55%, transparent 84%)',
                  filter: 'blur(14px)',
                }}
              />
            </div>
          )}
        </div>

        {/* Layer 2: All 7 Glass Vessels (inherent layer darkened by nightFactor; emissives live outside!) */}
        {/* 1. Cloche — Upper-left walnut square pedestal */}
        <div
          className="absolute z-[14] -translate-x-1/2"
          style={{ left: '31.6%', bottom: '49.6%', width: '14.0%' }}
        >
          <ClocheVessel onOpenAbout={() => onNavigate('#/about')} />
        </div>

        {/* 2. Amber ECG Bottle — Upper-right floating stone shelf (left half) */}
        <div
          className="absolute z-[12] -translate-x-1/2"
          style={{ left: '58.6%', bottom: '56.9%', width: '14.2%' }}
        >
          <AmberEcgVessel onOpenPulse={() => onNavigate('#/pulse')} />
        </div>

        {/* 3. Optical Prism Cube — Upper-right floating stone shelf (right half) */}
        <div
          className="absolute z-[12] -translate-x-1/2"
          style={{ left: '76.4%', bottom: '57.0%', width: '10.8%' }}
        >
          <PrismVessel onOpenGallery={() => onNavigate('#/gallery')} />
        </div>

        {/* 6. Message Bottle — Mid-right smoked acrylic bridge shelf */}
        <div
          className="absolute z-[16] -translate-x-1/2"
          style={{ left: '68.0%', bottom: '32.8%', width: '7.0%' }}
        >
          <MessageBottleVessel onOpenLetter={() => onNavigate('#/letter')} />
        </div>

        {/* 5. Turntable Glass Cloche — Mid-lower smoked acrylic platform */}
        <div
          className="absolute z-[18] -translate-x-1/2"
          style={{ left: '47.6%', bottom: '22.4%', width: '17.2%' }}
        >
          <TurntableVessel onOpenRain={() => onNavigate('#/rain')} />
        </div>

        {/* 4. Water Basin Wind Chimes — Lower-left foreground wide stone plinth */}
        <div
          className="absolute z-[20] -translate-x-1/2"
          style={{ left: '18.8%', bottom: '7.8%', width: '24.4%' }}
        >
          <WaterBasinVessel onOpenChimes={() => onNavigate('#/chimes')} />
        </div>

        {/* 7. Terrarium Sprout Jar — Lower-right foreground smoked acrylic plinth */}
        <div
          className="absolute z-[20] -translate-x-1/2"
          style={{ left: '85.4%', bottom: '7.6%', width: '16.5%' }}
        >
          <TerrariumVessel onOpenNotes={() => onNavigate('#/notes')} />
        </div>

        {/* Layer 3: Slanted daytime sunbeam, drifting dust motes & night cursor micro-refraction */}
        <div className="pointer-events-none absolute inset-0 z-[25]">
          <SunbeamDustCanvas light={light} pointerRef={pointerRef} />
        </div>
      </main>
    </div>
  );
}
