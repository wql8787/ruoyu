import React, { useRef, useState } from 'react';
import { useMuseum } from '../../../context/MuseumContext';
import { VesselMicroTag } from './VesselMicroTag';

interface TurntableVesselProps {
  onOpenRain: () => void;
  isMobile?: boolean;
}

/**
 * Vessel 05 — 微缩唱片玻璃罩
 * - Perspective spinning specular arc & fine playback progress ring over the black vinyl platter.
 * - Click platter to directly play/pause local .mp3 playlist.
 * - Press & drag horizontally on the platter to gently scrub playback progress.
 */
export function TurntableVessel({ onOpenRain, isMobile = false }: TurntableVesselProps) {
  const { isPlaying, togglePlay, currentTime, duration, seekByRatio, currentTrack } = useMuseum();
  const [hovered, setHovered] = useState(false);
  const [glintShift, setGlintShift] = useState(0);
  const [scrubbing, setScrubbing] = useState(false);

  const dragStartXRef = useRef(0);
  const startRatioRef = useRef(0);
  const didScrubRef = useRef(false);

  const progress = duration > 0 ? Math.max(0, Math.min(1, currentTime / duration)) : 0;
  const circumference = 2 * Math.PI * 44;
  const dashOffset = circumference * (1 - progress);

  const handlePlatterPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    dragStartXRef.current = e.clientX;
    startRatioRef.current = progress;
    didScrubRef.current = false;
    setScrubbing(true);
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const handlePlatterPointerMove = (e: React.PointerEvent) => {
    if (!scrubbing) return;
    e.stopPropagation();
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) {
      didScrubRef.current = true;
      // Gentle damped scrub sensitivity
      const deltaRatio = dx / 220;
      seekByRatio(startRatioRef.current + deltaRatio);
    }
  };

  const handlePlatterPointerUp = (e: React.PointerEvent) => {
    if (!scrubbing) return;
    e.stopPropagation();
    setScrubbing(false);
    try {
      (e.currentTarget as Element).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    if (!didScrubRef.current) {
      togglePlay();
    }
    didScrubRef.current = false;
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    setGlintShift(nx * 24);
  };

  return (
    <div
      className="group relative w-full select-none"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onPointerMove={handleMove}
      data-vessel="turntable"
      data-playing={isPlaying ? 'true' : 'false'}
    >
      {/* Subtle warm golden breathing glow along dome rim while playing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[10%] z-0 rounded-full transition-opacity duration-700"
        style={{
          background:
            'radial-gradient(circle at 50% 62%, rgba(246, 206, 126, 0.34) 0%, rgba(235, 184, 96, 0.1) 52%, transparent 74%)',
          opacity: isPlaying ? 0.9 : 0,
          filter: 'blur(12px)',
        }}
      />

      {/* Contact shadow */}
      <div
        className="vessel-contact-shadow absolute -bottom-[2%] left-[8%] h-[7%] w-[86%]"
        aria-hidden="true"
      />

      {/* Turntable cloche transparent asset */}
      <img
        src="./assets/museum/05_turntable.webp"
        alt="微缩唱片玻璃罩"
        draggable={false}
        className="pointer-events-none relative z-10 block h-auto w-full"
      />

      {/* Curved dome specular highlight shifting with cursor angle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[12%] top-[24%] bottom-[22%] z-20 overflow-hidden rounded-t-full transition-opacity duration-400"
        style={{ opacity: hovered ? 0.42 : 0.1 }}
      >
        <div
          className="h-full w-1/3"
          style={{
            transform: `translateX(${115 + glintShift * 2.5}%)`,
            background:
              'linear-gradient(108deg, transparent 0%, rgba(255,255,255,0.46) 50%, transparent 100%)',
            transition: 'transform 0.25s ease-out',
          }}
        />
      </div>

      {/* Perspective elliptical overlay right on the black vinyl platter */}
      <div
        onPointerDown={handlePlatterPointerDown}
        onPointerMove={handlePlatterPointerMove}
        onPointerUp={handlePlatterPointerUp}
        onPointerCancel={handlePlatterPointerUp}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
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
      >
        {/* Perspective foreshortened ring (scaleY ~ 0.34 matches camera pitch) */}
        <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
          <g transform="translate(50, 50) scale(1, 0.34) translate(-50, -50)">
            {/* Subtle base groove ring */}
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke="rgba(245, 224, 174, 0.22)"
              strokeWidth="1.6"
            />

            {/* Fine playback progress arc */}
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke="rgba(246, 212, 138, 0.9)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 50 50)"
            />

            {/* Rotating vinyl specular glint arcs */}
            <g
              className={`origin-center museum-spin-slow ${isPlaying ? '' : 'museum-spin-paused'}`}
              style={{ transformOrigin: '50px 50px' }}
            >
              <path
                d="M 18 50 A 32 32 0 0 1 50 18"
                fill="none"
                stroke="rgba(255, 250, 236, 0.72)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M 82 50 A 32 32 0 0 1 50 82"
                fill="none"
                stroke="rgba(255, 240, 200, 0.55)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="50" cy="50" r="8" fill="rgba(218, 184, 114, 0.35)" />
            </g>
          </g>
        </svg>
      </div>

      <VesselMicroTag
        label="听音"
        visible={hovered || isPlaying}
        alwaysSubtle={isMobile}
        onClick={onOpenRain}
        positionClass={isMobile ? 'bottom-2 right-2' : 'top-[12%] -right-2 translate-x-full'}
      />
    </div>
  );
}
