import React, { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { messageBottleUrl } from '../../assets/museum';
import { museumAudio } from '../../audio/museumAudio';
import { useMuseum } from '../../context/MuseumContext';
import { MUSEUM_OWNER } from '../../data/museum';
import { VesselBaseImage } from './VesselBaseImage';
import { VesselGrounding } from './VesselGrounding';
import { VesselMicroTag } from './VesselMicroTag';

interface MessageBottleVesselProps {
  onOpenLetter: () => void;
  isMobile?: boolean;
  tagActive?: boolean;
  onTagEnter?: () => void;
  onTagLeave?: () => void;
}

/**
 * Vessel 06 — 软木塞信封瓶
 * - Daytime: dynamic directional shadow + sunAngle-aligned wax seal specular glint.
 * - Nighttime: settles into cool shadow while upper shoulder catches faint warm-amber
 *   grazing light borrowed from 02_amber_ecg above.
 * - Click: woody stamp sound, brief warm seal flash + subtle elastic cork pop bounce,
 *   copies email cleanly (with execCommand fallback) and resets stamp on rapid clicks with zero ghosting.
 */
export function MessageBottleVessel({
  onOpenLetter,
  isMobile = false,
  tagActive,
  onTagEnter,
  onTagLeave,
}: MessageBottleVesselProps) {
  const { light } = useMuseum();
  const [hovered, setHovered] = useState(false);
  const [stampKey, setStampKey] = useState(0);
  const [corkPopKey, setCorkPopKey] = useState(0);
  const [flashActive, setFlashActive] = useState(false);
  const timerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    setHovered(true);
  };

  const handleCopyClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    museumAudio.unlockFromGesture();
    museumAudio.playStamp();

    // Robust clipboard copy with textarea execCommand fallback
    let copiedOk = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(MUSEUM_OWNER.email);
        copiedOk = true;
      }
    } catch {
      copiedOk = false;
    }
    if (!copiedOk) {
      try {
        const ta = document.createElement('textarea');
        ta.value = MUSEUM_OWNER.email;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        // Ignore restricted clipboard environment
      }
    }

    // Increment unique key so rapid consecutive clicks cleanly restart stamp & cork bounce without ghosting
    setStampKey((k) => k + 1);
    setCorkPopKey((k) => k + 1);
    setFlashActive(true);

    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => {
      setFlashActive(false);
      flashTimerRef.current = null;
    }, 420);

    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setStampKey(0);
      timerRef.current = null;
    }, 1950);
  };

  const nf = light.nightFactor;

  return (
    <div
      className="group relative w-full select-none"
      onPointerEnter={handleMouseEnter}
      onPointerLeave={() => setHovered(false)}
      onClick={handleCopyClick}
      role="button"
      tabIndex={0}
      aria-label="软木塞信封瓶：轻点复制邮箱地址，点击寄信打开信笺"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          void handleCopyClick(e as unknown as React.MouseEvent);
        }
      }}
      data-vessel="message-bottle"
      data-stamp-count={stampKey}
    >
      {/* 3-layer physical grounding shadow + clipped smoked acrylic bridge micro-frosted reflection */}
      <VesselGrounding
        src={messageBottleUrl}
        surface="acrylic"
        material="clear-glass"
        contactLeftPct={3.0}
        contactWidthPct={94.0}
        arcRisePct={2.8}
        frontShelfClearPct={2.35}
        reflectionScaleY={0.38}
        isMobile={isMobile}
      />

      {/* Bottle floats gently up 2px on hover + elastic cork bounce on stamp */}
      <div
        className="relative z-10 cursor-pointer transition-transform duration-300 ease-out"
        style={hovered ? { transform: 'translateY(-2px)' } : undefined}
      >
        <div key={`cork-${corkPopKey}`} className={corkPopKey > 0 ? 'cork-pop-active' : ''}>
          <VesselBaseImage src={messageBottleUrl} alt="软木塞信封瓶" />

          {/* Nighttime subtle warm-amber shoulder rim glow borrowed from 02_amber_ecg above */}
          {nf > 0.1 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
              style={{
                opacity: `calc(${(nf * 0.72).toFixed(3)} * (0.82 + var(--amber-pulse, 0) * 0.24))`,
                mixBlendMode: 'screen',
                background:
                  'radial-gradient(ellipse 74% 34% at 44% 18%, rgba(255, 186, 94, 0.56) 0%, rgba(235, 148, 56, 0.18) 52%, transparent 82%)',
                maskImage: `url("${messageBottleUrl}")`,
                maskSize: '100% 100%',
                maskRepeat: 'no-repeat',
                WebkitMaskImage: `url("${messageBottleUrl}")`,
                WebkitMaskSize: '100% 100%',
                WebkitMaskRepeat: 'no-repeat',
              }}
            />
          )}

          {/* Silhouette-masked gentle warm glass bloom on hover or stamp click (zero rectangular sweep bar) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-400 ease-out"
            style={{
              opacity: flashActive ? 0.56 : hovered ? 0.16 * (1 - nf * 0.45) : 0,
              mixBlendMode: 'screen',
              background:
                'radial-gradient(ellipse 68% 48% at 50% 56%, rgba(255, 232, 182, 0.72) 0%, rgba(244, 184, 102, 0.24) 52%, transparent 84%)',
              maskImage: `url("${messageBottleUrl}")`,
              maskSize: '100% 100%',
              maskRepeat: 'no-repeat',
              WebkitMaskImage: `url("${messageBottleUrl}")`,
              WebkitMaskSize: '100% 100%',
              WebkitMaskRepeat: 'no-repeat',
            }}
          />
        </div>

        {/* Vector circular postmark seal stamped onto bottle center when copied */}
        {stampKey > 0 && (
          <div
            key={stampKey}
            data-testid="bottle-stamp"
            aria-live="polite"
            className="stamp-seal-anim pointer-events-none absolute top-[48%] left-1/2 z-30 flex h-[32%] w-[70%] -translate-x-1/2 -translate-y-1/2 items-center justify-center"
          >
            <div className="flex aspect-square w-full max-w-[78px] flex-col items-center justify-center rounded-full border-[1.5px] border-[#b4533c]/90 bg-[#faf4e8]/90 text-[#8f3825] shadow-sm backdrop-blur-[2px]">
              <div className="flex h-[84%] w-[84%] flex-col items-center justify-center rounded-full border border-dashed border-[#b4533c]/75">
                <Check className="h-4 w-4" strokeWidth={2} />
                <span className="mt-0.5 text-[9px] tracking-[0.16em]">已复制</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {!isMobile && (
        <VesselMicroTag
          label="寄信"
          visible={Boolean(tagActive ?? hovered) || stampKey > 0}
          side="right"
          onClick={onOpenLetter}
          onPointerEnter={onTagEnter}
          onPointerLeave={onTagLeave}
          testId="micro-tag-message-bottle"
          positionClass="top-[24%] -right-2 translate-x-full"
        />
      )}
    </div>
  );
}
