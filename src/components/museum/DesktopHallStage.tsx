import React, { useMemo, useRef } from 'react';
import { useMuseum } from '../../context/MuseumContext';
import { SunbeamDustCanvas } from './SunbeamDustCanvas';
import { AmberEcgVessel } from './vessels/AmberEcgVessel';
import { ClocheVessel } from './vessels/ClocheVessel';
import { MessageBottleVessel } from './vessels/MessageBottleVessel';
import { PrismVessel } from './vessels/PrismVessel';
import { TerrariumVessel } from './vessels/TerrariumVessel';
import { TurntableVessel } from './vessels/TurntableVessel';
import { WaterBasinVessel } from './vessels/WaterBasinVessel';

interface DesktopHallStageProps {
  onNavigate: (hash: string) => void;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function computeLightingStyle(sunProgress: number) {
  // Piecewise smooth interpolation:
  // 0.16 (Morning) -> 0.52 (Golden Afternoon) -> 0.88 (Blue Night)
  let brightness = 1.01;
  let saturate = 1.04;
  let contrast = 1.0;
  let tintRgba = 'rgba(255, 222, 162, 0.12)';
  let nightVeilOpacity = 0;

  if (sunProgress <= 0.52) {
    const t = Math.max(0, Math.min(1, (sunProgress - 0.14) / (0.52 - 0.14)));
    brightness = lerp(1.03, 1.01, t);
    saturate = lerp(0.95, 1.05, t);
    contrast = lerp(0.99, 1.01, t);
    const r = Math.round(lerp(245, 255, t));
    const g = Math.round(lerp(240, 218, t));
    const b = Math.round(lerp(236, 152, t));
    const a = lerp(0.11, 0.13, t);
    tintRgba = `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
    nightVeilOpacity = 0;
  } else {
    const t = Math.max(0, Math.min(1, (sunProgress - 0.52) / (0.9 - 0.52)));
    brightness = lerp(1.01, 0.76, t);
    saturate = lerp(1.05, 0.9, t);
    contrast = lerp(1.01, 1.05, t);
    const r = Math.round(lerp(255, 26, t));
    const g = Math.round(lerp(218, 44, t));
    const b = Math.round(lerp(152, 78, t));
    const a = lerp(0.13, 0.34, t);
    tintRgba = `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
    nightVeilOpacity = t * 0.28;
  }

  return {
    filter: `brightness(${brightness.toFixed(3)}) saturate(${saturate.toFixed(3)}) contrast(${contrast.toFixed(3)})`,
    tintRgba,
    nightVeilOpacity,
  };
}

/**
 * Desktop 16:9 Interactive Glass Museum Stage (>= 768px).
 * Displays all 7 layered transparent glass vessels in a single viewport with
 * zero scrollbars, zero clipping, seamless matte wall surround, and live sunbeam dust.
 */
export function DesktopHallStage({ onNavigate }: DesktopHallStageProps) {
  const { sunProgress } = useMuseum();
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });

  const lighting = useMemo(() => computeLightingStyle(sunProgress), [sunProgress]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
      active: true,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  return (
    <div
      className="relative flex h-dvh w-screen items-center justify-center overflow-hidden"
      style={{
        background:
          'linear-gradient(90deg, #5d5e51 0%, #7d7f71 22%, #9a998b 33%, #787b6d 56%, #666a5e 82%, #63665a 100%)',
        filter: lighting.filter,
        transition: 'filter 0.45s ease',
      }}
    >
      {/* Seamless bottom plinth continuation when viewport is taller than 16:9 (e.g. 1440x900) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[12dvh]"
        style={{
          background:
            'linear-gradient(90deg, #d7d2ca 0%, #cfc9c0 49.8%, #57594e 50.1%, #57594e 69.5%, #7d7c73 70%, #737269 100%)',
        }}
      />

      {/* Seamless atmospheric color-temperature surround tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] transition-colors duration-500"
        style={{
          background: `radial-gradient(ellipse 90% 80% at 30% 15%, ${lighting.tintRgba}, transparent 75%)`,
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
        {/* Base empty plinth exhibition room */}
        <img
          src="./assets/museum/stage-bg.webp"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
        />

        {/* Delicate temperature glaze over stage background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5] transition-all duration-500"
          style={{
            background: `linear-gradient(132deg, ${lighting.tintRgba} 0%, transparent 62%, rgba(18, 28, 46, ${lighting.nightVeilOpacity.toFixed(3)}) 100%)`,
          }}
        />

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

        {/* Slanted sunbeam & drifting dust motes canvas (above vessels, pointer-events: none) */}
        <div className="pointer-events-none absolute inset-0 z-[25]">
          <SunbeamDustCanvas sunProgress={sunProgress} pointerRef={pointerRef} />
        </div>
      </main>
    </div>
  );
}
