import React, { useRef, useState } from 'react';
import { useMuseum } from '../../../context/MuseumContext';
import { SproutSvg } from '../SproutSvg';
import { VesselMicroTag } from './VesselMicroTag';

interface TerrariumVesselProps {
  onOpenNotes: () => void;
  isMobile?: boolean;
}

const MIST_OFFSETS = [
  { left: '30%', delay: '0ms', size: 3.5 },
  { left: '42%', delay: '65ms', size: 2.8 },
  { left: '51%', delay: '30ms', size: 4.0 },
  { left: '60%', delay: '95ms', size: 3.0 },
  { left: '68%', delay: '45ms', size: 2.6 },
  { left: '37%', delay: '120ms', size: 2.5 },
  { left: '55%', delay: '140ms', size: 3.2 },
];

/**
 * Vessel 07 — 生态嫩芽罐
 * - Living dynamic SVG sprout growing from the moss center based on localStorage days.
 * - Hover gently bends the sprout phototropically toward the cursor.
 * - Click jar sprays fine mist droplets down onto the moss with water-mist audio.
 */
export function TerrariumVessel({ onOpenNotes, isMobile = false }: TerrariumVesselProps) {
  const { sproutStage, waterSprout } = useMuseum();
  const [hovered, setHovered] = useState(false);
  const [bendDeg, setBendDeg] = useState(0);
  const [mistKey, setMistKey] = useState(0);
  const [misted, setMisted] = useState(false);
  const mistTimerRef = useRef<number | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
    setBendDeg(Math.max(-11, Math.min(11, nx * 10.5)));
  };

  const handlePointerLeave = () => {
    setHovered(false);
    setBendDeg(0);
  };

  const handleMistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    waterSprout();
    setMistKey((k) => k + 1);
    setMisted(true);
    if (mistTimerRef.current !== null) window.clearTimeout(mistTimerRef.current);
    mistTimerRef.current = window.setTimeout(() => {
      setMisted(false);
      mistTimerRef.current = null;
    }, 1150);
  };

  return (
    <div
      className="group relative w-full select-none"
      onPointerEnter={() => setHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleMistClick}
      role="button"
      tabIndex={0}
      aria-label="生态苔藓嫩芽罐：轻点洒水雾，点击慢写进入生长日志"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleMistClick(e as unknown as React.MouseEvent);
        }
      }}
      data-vessel="terrarium"
      data-sprout-stage={sproutStage}
    >
      {/* Contact shadow */}
      <div
        className="vessel-contact-shadow absolute -bottom-[1.5%] left-[12%] h-[6.5%] w-[78%]"
        aria-hidden="true"
      />

      {/* Terrarium glass jar transparent asset */}
      <img
        src="./assets/museum/07_terrarium.webp"
        alt="生态苔藓嫩芽罐"
        draggable={false}
        className="pointer-events-none relative z-10 block h-auto w-full transition-all duration-700"
        style={{
          filter: misted ? 'brightness(1.07) saturate(1.1)' : 'none',
        }}
      />

      {/* Living SVG sprout rising clearly from the moss center (~28-32% of jar empty space) */}
      <div className="pointer-events-none absolute top-[17%] left-[25%] z-20 h-[50%] w-[50%]">
        <SproutSvg stage={sproutStage} bendDeg={bendDeg} misted={misted} className="h-full w-full" />
      </div>

      {/* Falling fine mist droplets when watered */}
      {mistKey > 0 && (
        <div
          key={mistKey}
          data-testid="terrarium-mist"
          aria-hidden="true"
          className="pointer-events-none absolute top-[14%] left-[18%] z-20 h-[52%] w-[64%] overflow-hidden"
        >
          {MIST_OFFSETS.map((d, i) => (
            <span
              key={i}
              className="mist-drop absolute top-0 rounded-full bg-[#e9f8ff]/90 shadow-[0_0_5px_rgba(220,248,255,0.85)]"
              style={{
                left: d.left,
                width: `${d.size}px`,
                height: `${d.size * 1.45}px`,
                animationDelay: d.delay,
              }}
            />
          ))}
        </div>
      )}

      {!isMobile && (
        <VesselMicroTag
          label="慢写"
          visible={hovered || misted}
          onClick={onOpenNotes}
          positionClass="top-[14%] -left-2 -translate-x-full"
        />
      )}
    </div>
  );
}
