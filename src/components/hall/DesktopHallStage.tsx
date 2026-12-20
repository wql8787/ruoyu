import React, { useCallback, useEffect, useRef, useState } from 'react';
import { stageBgUrl } from '../../assets/museum';
import { useMuseum } from '../../context/MuseumContext';
import { SunbeamDustCanvas } from './SunbeamDustCanvas';
import { AmberEcgVessel } from '../vessels/AmberEcgVessel';
import { ClocheVessel } from '../vessels/ClocheVessel';
import { MessageBottleVessel } from '../vessels/MessageBottleVessel';
import { PrismVessel } from '../vessels/PrismVessel';
import { TerrariumVessel } from '../vessels/TerrariumVessel';
import { TurntableVessel } from '../vessels/TurntableVessel';
import { WaterBasinVessel } from '../vessels/WaterBasinVessel';

type VesselId =
  | 'cloche'
  | 'amber-ecg'
  | 'prism'
  | 'message-bottle'
  | 'turntable'
  | 'water-basin'
  | 'terrarium';

const HOVER_GRACE_MS = 320;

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
  const [activeVesselId, setActiveVesselId] = useState<VesselId | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const handleVesselEnter = useCallback(
    (id: VesselId) => {
      clearHideTimer();
      setActiveVesselId(id);
    },
    [clearHideTimer]
  );

  const handleVesselLeave = useCallback(
    (id: VesselId) => {
      clearHideTimer();
      hideTimerRef.current = window.setTimeout(() => {
        setActiveVesselId((cur) => (cur === id ? null : cur));
        hideTimerRef.current = null;
      }, HOVER_GRACE_MS);
    },
    [clearHideTimer]
  );

  useEffect(() => clearHideTimer, [clearHideTimer]);

  const vesselZ = (id: VesselId, baseZ: string) =>
    activeVesselId === id ? 'z-[35]' : baseZ;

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
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex h-dvh w-screen items-center justify-center overflow-hidden bg-[#606356]"
      data-light-phase={light.phase}
      data-night-factor={nf.toFixed(3)}
      data-direct-sun={light.directSunStrength.toFixed(3)}
    >
      {/* 16:9 exhibition coordinate core; extended 3072x1440 stage-bg bleeds seamlessly edge-to-edge on 4:3..32:9 */}
      <main
        aria-label="玻璃器皿互动展厅"
        className="relative z-10 aspect-[16/9] shrink-0"
        style={{
          width: 'max(min(100vw, 177.7778dvh), 62.5vw, 133.3333dvh)',
        }}
        data-testid="desktop-stage"
      >
        {/* Layer 0: Seamless full-bleed exhibition hall (3072x1440, core 1920x1080 at 30%/16.6667% inset) */}
        <img
          src={stageBgUrl}
          alt=""
          aria-hidden="true"
          width={3072}
          height={1440}
          draggable={false}
          decoding="sync"
          fetchPriority="high"
          className="pointer-events-none absolute z-0 max-w-none select-none"
          style={{
            left: '-30%',
            top: '-16.6667%',
            width: '160%',
            height: '133.3333%',
            filter: light.stageBgFilter === 'none' ? undefined : light.stageBgFilter,
          }}
        />

        {/* Layer 1a: Full-bleed atmospheric color-temperature veil (above stage-bg, strictly below all 7 vessels) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-[6] transition-all duration-500"
          style={{
            left: '-30%',
            top: '-16.6667%',
            width: '160%',
            height: '133.3333%',
            background:
              nf > 0.3
                ? `radial-gradient(ellipse 68% 62% at 24% 18%, rgba(122, 166, 224, ${(nf * 0.22).toFixed(3)}) 0%, rgba(28, 46, 78, ${(nf * 0.28).toFixed(3)}) 56%, rgba(12, 20, 36, ${(nf * 0.36).toFixed(3)}) 100%)`
                : `linear-gradient(132deg, rgba(${ar}, ${ag}, ${ab}, ${(0.1 + df * 0.16).toFixed(3)}) 0%, transparent 68%)`,
          }}
        />

        {/* Layer 1: Secondary Wall & Plinth Illumination anchored to core plinth geometry */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[8]">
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

        {/* Layer 2: All 7 Glass Vessels (explicit left/bottom/width — zero translateX(-50%) subpixel blur!
            Active hovered vessel dynamically lifts to z-[35] so neighboring hitboxes never steal the cursor) */}
        {/* 1. Cloche — Upper-left walnut square pedestal */}
        <div
          className={`absolute ${vesselZ('cloche', 'z-[14]')}`}
          style={{ left: '24.6%', bottom: '49.65%', width: '14.0%' }}
          onPointerEnter={() => handleVesselEnter('cloche')}
          onPointerLeave={() => handleVesselLeave('cloche')}
        >
          <ClocheVessel
            onOpenAbout={() => onNavigate('#/about')}
            tagActive={activeVesselId === 'cloche'}
            onTagEnter={() => handleVesselEnter('cloche')}
            onTagLeave={() => handleVesselLeave('cloche')}
          />
        </div>

        {/* 2. Amber ECG Bottle — Upper-right floating stone shelf (left half) */}
        <div
          className={`absolute ${vesselZ('amber-ecg', 'z-[12]')}`}
          style={{ left: '51.5%', bottom: '57.05%', width: '14.2%' }}
          onPointerEnter={() => handleVesselEnter('amber-ecg')}
          onPointerLeave={() => handleVesselLeave('amber-ecg')}
        >
          <AmberEcgVessel
            onOpenPulse={() => onNavigate('#/pulse')}
            tagActive={activeVesselId === 'amber-ecg'}
            onTagEnter={() => handleVesselEnter('amber-ecg')}
            onTagLeave={() => handleVesselLeave('amber-ecg')}
          />
        </div>

        {/* 3. Optical Prism Cube — Upper-right floating stone shelf (right half) */}
        <div
          className={`absolute ${vesselZ('prism', 'z-[12]')}`}
          style={{ left: '71.0%', bottom: '57.10%', width: '10.8%' }}
          onPointerEnter={() => handleVesselEnter('prism')}
          onPointerLeave={() => handleVesselLeave('prism')}
        >
          <PrismVessel
            onOpenGallery={() => onNavigate('#/gallery')}
            tagActive={activeVesselId === 'prism'}
            onTagEnter={() => handleVesselEnter('prism')}
            onTagLeave={() => handleVesselLeave('prism')}
          />
        </div>

        {/* 6. Message Bottle — Mid-right smoked acrylic bridge shelf */}
        <div
          className={`absolute ${vesselZ('message-bottle', 'z-[16]')}`}
          style={{ left: '64.5%', bottom: '32.95%', width: '7.0%' }}
          onPointerEnter={() => handleVesselEnter('message-bottle')}
          onPointerLeave={() => handleVesselLeave('message-bottle')}
        >
          <MessageBottleVessel
            onOpenLetter={() => onNavigate('#/letter')}
            tagActive={activeVesselId === 'message-bottle'}
            onTagEnter={() => handleVesselEnter('message-bottle')}
            onTagLeave={() => handleVesselLeave('message-bottle')}
          />
        </div>

        {/* 5. Turntable Glass Cloche — Mid-lower smoked acrylic platform */}
        <div
          className={`absolute ${vesselZ('turntable', 'z-[18]')}`}
          style={{ left: '39.0%', bottom: '21.40%', width: '17.2%' }}
          onPointerEnter={() => handleVesselEnter('turntable')}
          onPointerLeave={() => handleVesselLeave('turntable')}
        >
          <TurntableVessel
            onOpenRain={() => onNavigate('#/rain')}
            tagActive={activeVesselId === 'turntable'}
            onTagEnter={() => handleVesselEnter('turntable')}
            onTagLeave={() => handleVesselLeave('turntable')}
          />
        </div>

        {/* 4. Water Basin Wind Chimes — Lower-left foreground wide stone plinth */}
        <div
          className={`absolute ${vesselZ('water-basin', 'z-[20]')}`}
          style={{ left: '6.6%', bottom: '7.50%', width: '24.4%' }}
          onPointerEnter={() => handleVesselEnter('water-basin')}
          onPointerLeave={() => handleVesselLeave('water-basin')}
        >
          <WaterBasinVessel
            onOpenChimes={() => onNavigate('#/chimes')}
            tagActive={activeVesselId === 'water-basin'}
            onTagEnter={() => handleVesselEnter('water-basin')}
            onTagLeave={() => handleVesselLeave('water-basin')}
          />
        </div>

        {/* 7. Terrarium Sprout Jar — Lower-right foreground smoked acrylic plinth */}
        <div
          className={`absolute ${vesselZ('terrarium', 'z-[20]')}`}
          style={{ left: '77.15%', bottom: '7.55%', width: '16.5%' }}
          onPointerEnter={() => handleVesselEnter('terrarium')}
          onPointerLeave={() => handleVesselLeave('terrarium')}
        >
          <TerrariumVessel
            onOpenNotes={() => onNavigate('#/notes')}
            tagActive={activeVesselId === 'terrarium'}
            onTagEnter={() => handleVesselEnter('terrarium')}
            onTagLeave={() => handleVesselLeave('terrarium')}
          />
        </div>
      </main>

      {/* Layer 3: Full-viewport slanted daytime sunbeam, drifting dust motes & night cursor micro-refraction */}
      <div className="pointer-events-none absolute inset-0 z-[25]">
        <SunbeamDustCanvas light={light} pointerRef={pointerRef} />
      </div>
    </div>
  );
}
