import React, { useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { museumAudio } from '../../../audio/museumAudio';
import { MUSEUM_OWNER } from '../../../data/museum';
import { VesselMicroTag } from './VesselMicroTag';

interface MessageBottleVesselProps {
  onOpenLetter: () => void;
  isMobile?: boolean;
}

/**
 * Vessel 06 — 软木塞信封瓶
 * - Hover: floats gently 2px up with a warm specular glint across the wax seal.
 * - Click bottle: copies email with woody stamp sound & stamps a fading circular postmark seal.
 * - Click micro-tag: opens cotton-paper letter modal.
 */
export function MessageBottleVessel({ onOpenLetter, isMobile = false }: MessageBottleVesselProps) {
  const [hovered, setHovered] = useState(false);
  const [stampKey, setStampKey] = useState(0);
  const [glintKey, setGlintKey] = useState(0);
  const timerRef = useRef<number | null>(null);

  const handleMouseEnter = () => {
    setHovered(true);
    setGlintKey((k) => k + 1);
  };

  const handleCopyClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    museumAudio.playStamp();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(MUSEUM_OWNER.email);
      } else {
        const ta = document.createElement('textarea');
        ta.value = MUSEUM_OWNER.email;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
    } catch {
      // Clipboard fallback ignored silently
    }
    setStampKey((k) => k + 1);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setStampKey(0);
      timerRef.current = null;
    }, 2000);
  };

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
    >
      {/* Contact shadow */}
      <div
        className="vessel-contact-shadow absolute -bottom-[1.5%] left-[12%] h-[5%] w-[78%] transition-transform duration-300"
        style={{ transform: hovered ? 'scale(0.95)' : 'scale(1)' }}
        aria-hidden="true"
      />

      {/* Bottle floats up 2px on hover */}
      <div
        className="relative z-10 cursor-pointer transition-transform duration-300 ease-out"
        style={{ transform: hovered ? 'translateY(-2px)' : 'translateY(0)' }}
      >
        <img
          src="./assets/museum/06_message_bottle.webp"
          alt="软木塞信封瓶"
          draggable={false}
          className="pointer-events-none block h-auto w-full"
        />

        {/* Warm glint sweeping across wax seal on hover */}
        {glintKey > 0 && (
          <div
            key={glintKey}
            aria-hidden="true"
            className="pointer-events-none absolute top-[53%] left-[34%] z-20 h-[16%] w-[34%] overflow-hidden rounded-full"
          >
            <div
              className="seal-glint-active h-full w-1/2"
              style={{
                background:
                  'linear-gradient(90deg, transparent, rgba(255, 240, 200, 0.85), transparent)',
              }}
            />
          </div>
        )}

        {/* Vector circular postmark seal stamped onto bottle center when copied */}
        {stampKey > 0 && (
          <div
            key={stampKey}
            data-testid="bottle-stamp"
            aria-live="polite"
            className="stamp-seal-anim pointer-events-none absolute top-[48%] left-1/2 z-30 flex h-[32%] w-[70%] -translate-x-1/2 -translate-y-1/2 items-center justify-center"
          >
            <div className="flex aspect-square w-full max-w-[78px] flex-col items-center justify-center rounded-full border-[1.5px] border-[#b4533c]/90 bg-[#faf4e8]/88 text-[#8f3825] shadow-sm backdrop-blur-[2px]">
              <div className="flex h-[84%] w-[84%] flex-col items-center justify-center rounded-full border border-dashed border-[#b4533c]/75">
                <Check className="h-4 w-4" strokeWidth={2} />
                <span className="mt-0.5 text-[9px] tracking-[0.16em]">已复制</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <VesselMicroTag
        label="寄信"
        visible={hovered || stampKey > 0}
        alwaysSubtle={isMobile}
        onClick={onOpenLetter}
        positionClass={isMobile ? 'bottom-2 right-2' : 'top-[24%] -right-2 translate-x-full'}
      />
    </div>
  );
}
