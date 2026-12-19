import React, { useEffect, useRef, useState } from 'react';
import { museumAudio } from '../../../audio/museumAudio';
import { useMuseum } from '../../../context/MuseumContext';
import { VesselBaseImage } from './VesselBaseImage';
import { VesselMicroTag } from './VesselMicroTag';

interface TurntableVesselProps {
  onOpenRain: () => void;
  isMobile?: boolean;
}

/**
 * Vessel 05 — 微缩唱片玻璃罩
 * - Perspective spinning specular arc & fine playback progress ring over the black vinyl platter.
 * - Nighttime: rests quietly darkened; ONLY when isPlaying === true does a tiny warm-amber
 *   pilot power LED illuminate at the lower-right base and the spinning platter arc breathe
 *   with a restrained warm reflection. Pausing turns all indicators strictly off.
 * - Window-level pointer safeguards guarantee scrubbing never gets stuck if dragged outside.
 */
export function TurntableVessel({ onOpenRain, isMobile = false }: TurntableVesselProps) {
  const { isPlaying, togglePlay, currentTime, duration, seekByRatio, currentTrack, light } =
    useMuseum();
  const [hovered, setHovered] = useState(false);
  const [glintShift, setGlintShift] = useState(0);
  const [scrubbing, setScrubbing] = useState(false);

  const dragStartXRef = useRef(0);
  const startRatioRef = useRef(0);
  const didScrubRef = useRef(false);
  const seekByRatioRef = useRef(seekByRatio);
  seekByRatioRef.current = seekByRatio;
  const togglePlayRef = useRef(togglePlay);
  togglePlayRef.current = togglePlay;

  const progress = duration > 0 ? Math.max(0, Math.min(1, currentTime / duration)) : 0;
  const circumference = 2 * Math.PI * 44;
  const dashOffset = circumference * (1 - progress);

  // Window-level pointer safeguards so dragging outside viewport/element never sticks
  useEffect(() => {
    if (!scrubbing) return;
    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - dragStartXRef.current;
      if (Math.abs(dx) > 6) {
        didScrubRef.current = true;
        const deltaRatio = dx / 220;
        seekByRatioRef.current(startRatioRef.current + deltaRatio);
      }
    };
    const onEnd = () => {
      setScrubbing(false);
      if (!didScrubRef.current) {
        togglePlayRef.current();
      }
      didScrubRef.current = false;
    };
    const onCancel = () => {
      setScrubbing(false);
      didScrubRef.current = false;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('blur', onCancel);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('blur', onCancel);
    };
  }, [scrubbing]);

  const handlePlatterPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    // Synchronously unlock Web Audio on pointerdown (universal user-activation gesture)
    museumAudio.unlockFromGesture();
    dragStartXRef.current = e.clientX;
    startRatioRef.current = progress;
    didScrubRef.current = false;
    setScrubbing(true);
    try {
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    } catch {
      // Window listeners handle fallback
    }
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    setGlintShift(nx * 24);
  };

  const nf = light.nightFactor;

  return (
    <div
      className="group relative w-full select-none"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onPointerMove={handleMove}
      data-vessel="turntable"
      data-playing={isPlaying ? 'true' : 'false'}
      data-scrubbing={scrubbing ? 'true' : 'false'}
    >
      {/* Subtle warm golden breathing glow along dome rim STRICTLY while playing */}
      {isPlaying && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[12%] z-0 rounded-full transition-opacity duration-700"
          style={{
            background:
              'radial-gradient(circle at 50% 62%, rgba(246, 198, 118, 0.34) 0%, rgba(235, 168, 80, 0.12) 52%, transparent 74%)',
            opacity: 0.52 + nf * 0.44,
            mixBlendMode: 'screen',
            filter: 'blur(12px)',
          }}
        />
      )}

      {/* Dynamic directional contact shadow */}
      <div
        className="vessel-contact-shadow absolute -bottom-[2%] left-[8%] h-[7%] w-[86%]"
        aria-hidden="true"
      />

      {/* Inherent turntable cloche WebP with night darkening & glare damper */}
      <VesselBaseImage src="./assets/museum/05_turntable.webp" alt="微缩唱片玻璃罩" />

      {/* Curved dome specular highlight shifting with cursor angle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[12%] top-[24%] bottom-[22%] z-20 overflow-hidden rounded-t-full transition-opacity duration-400"
        style={{
          opacity: (hovered ? 0.42 : 0.1) * (1 - nf * 0.55),
          mixBlendMode: 'screen',
        }}
      >
        <div
          className="h-full w-1/3"
          style={{
            transform: `translateX(${115 + glintShift * 2.5}%)`,
            background:
              'linear-gradient(108deg, transparent 0%, rgba(255,255,255,0.44) 50%, transparent 100%)',
            transition: 'transform 0.25s ease-out',
          }}
        />
      </div>

      {/* Tiny warm-amber pilot power LED at lower-right corner — ONLY illuminated when playing === true */}
      {isPlaying && (
        <div
          aria-hidden="true"
          data-testid="turntable-pilot-led"
          className="turntable-pilot-breathe pointer-events-none absolute right-[15.5%] bottom-[16.5%] z-30 flex h-2.5 w-2.5 items-center justify-center"
          style={{ mixBlendMode: 'screen' }}
        >
          {/* Soft micro amber halo */}
          <span
            className="absolute inset-[-6px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 178, 78, 0.72) 0%, rgba(242, 136, 44, 0.22) 52%, transparent 78%)',
              opacity: 0.55 + nf * 0.45,
            }}
          />
          {/* Crisp warm-orange pinpoint LED */}
          <span
            className="relative block h-[4.5px] w-[4.5px] rounded-full"
            style={{
              backgroundColor: '#ffcf86',
              boxShadow: '0 0 6px 1.5px rgba(255, 166, 62, 0.92)',
            }}
          />
        </div>
      )}

      {/* Perspective elliptical overlay right on the black vinyl platter */}
      <div
        onPointerDown={handlePlatterPointerDown}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            museumAudio.unlockFromGesture();
            togglePlay();
          }
        }}
        title={
          isPlaying
            ? `正在播放：${currentTrack.title}（轻点暂停，左右拖调进度）`
            : `轻点唱片播放：${currentTrack.title}`
        }
        aria-label={isPlaying ? `暂停播放 ${currentTrack.title}` : `播放唱片 ${currentTrack.title}`}
        data-testid="turntable-platter"
        className="absolute top-[55%] left-[19%] z-20 h-[19%] w-[47%] cursor-pointer"
        style={{ mixBlendMode: isPlaying ? 'screen' : 'normal' }}
      >
        <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
          <g transform="translate(50, 50) scale(1, 0.34) translate(-50, -50)">
            {/* Subtle base groove ring */}
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke={
                isPlaying
                  ? 'rgba(245, 212, 152, 0.3)'
                  : nf > 0.6
                    ? 'rgba(180, 198, 224, 0.12)'
                    : 'rgba(245, 224, 174, 0.2)'
              }
              strokeWidth="1.6"
            />

            {/* Fine playback progress arc */}
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke={
                isPlaying
                  ? 'rgba(255, 212, 134, 0.92)'
                  : nf > 0.6
                    ? 'rgba(180, 196, 220, 0.24)'
                    : 'rgba(246, 212, 138, 0.72)'
              }
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 50 50)"
            />

            {/* Rotating vinyl specular glint arcs (dimmed completely when paused at night; warm breathing reflection while playing) */}
            <g
              className={`origin-center museum-spin-slow ${isPlaying ? '' : 'museum-spin-paused'}`}
              style={{
                transformOrigin: '50px 50px',
                opacity: isPlaying ? 0.92 : Math.max(0.14, 0.68 - nf * 0.56),
                transition: 'opacity 0.45s ease',
              }}
            >
              <path
                d="M 18 50 A 32 32 0 0 1 50 18"
                fill="none"
                stroke={isPlaying ? 'rgba(255, 228, 176, 0.84)' : 'rgba(255, 250, 236, 0.62)'}
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M 82 50 A 32 32 0 0 1 50 82"
                fill="none"
                stroke={isPlaying ? 'rgba(255, 198, 118, 0.62)' : 'rgba(255, 240, 200, 0.46)'}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle
                cx="50"
                cy="50"
                r="8"
                fill={isPlaying ? 'rgba(245, 194, 112, 0.42)' : 'rgba(218, 184, 114, 0.22)'}
              />
            </g>
          </g>
        </svg>
      </div>

      {!isMobile && (
        <VesselMicroTag
          label="听音"
          visible={hovered}
          onClick={onOpenRain}
          positionClass="top-[12%] -right-2 translate-x-full"
        />
      )}
    </div>
  );
}
