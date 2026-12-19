import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface FantasyOverlayProps {
  enabled: boolean;
  burstKey?: number;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  swayPhase: number;
  swaySpeed: number;
  opacity: number;
  color: string;
}

const PETAL_COLORS = [
  'rgba(255, 183, 197, 0.78)',
  'rgba(255, 209, 220, 0.72)',
  'rgba(255, 226, 234, 0.82)',
  'rgba(249, 168, 212, 0.65)',
];

declare global {
  interface Window {
    L2Dwidget?: {
      init: (config: Record<string, unknown>) => void;
    };
    __ruoyuLive2dLoaded?: boolean;
  }
}

function SakuraCanvas({ burst }: { burst?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const count = burst
      ? Math.min(130, Math.max(70, Math.floor(width / 11)))
      : Math.min(42, Math.max(20, Math.floor(width / 36)));
    const createPetal = (randomY: boolean): Petal => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -20 - Math.random() * 60,
      vx: burst ? (Math.random() - 0.25) * 1.8 : (Math.random() - 0.35) * 0.4,
      vy: burst ? 2.6 + Math.random() * 2.8 : 0.65 + Math.random() * 0.85,
      size: burst ? 7 + Math.random() * 9 : 6 + Math.random() * 7,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * (burst ? 0.08 : 0.025),
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.015 + Math.random() * (burst ? 0.04 : 0.02),
      opacity: burst ? 0.72 + Math.random() * 0.28 : 0.5 + Math.random() * 0.45,
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
    });

    const petals: Petal[] = Array.from({ length: count }, () =>
      createPetal(true)
    );

    const mouse = { x: -9999, y: -9999, active: false };
    const onPointerMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };
    const onPointerLeave = () => {
      mouse.active = false;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    let rafId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.swayPhase += p.swaySpeed;
        p.angle += p.spin;

        // Gentle wind sway
        const wind = Math.sin(p.swayPhase) * 0.28;

        // Mouse repulsion physics
        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const distSq = dx * dx + dy * dy;
          const radius = 120;
          if (distSq < radius * radius && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = ((radius - dist) / radius) * 0.85;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force * 0.45;
          }
        }

        // Damping back to terminal drift
        p.vx *= 0.96;
        p.vy = p.vy * 0.96 + (0.65 + (p.size / 13) * 0.6) * 0.04;

        p.x += p.vx + wind;
        p.y += p.vy;

        if (p.y > height + 30 || p.x < -40 || p.x > width + 40) {
          Object.assign(p, createPetal(false));
        }

        // Draw stylized sakura petal
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(1, 0.72 + Math.sin(p.swayPhase) * 0.22);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.bezierCurveTo(
          p.size * 0.8,
          -p.size * 0.6,
          p.size * 0.9,
          p.size * 0.5,
          0,
          p.size * 0.95
        );
        ctx.bezierCurveTo(
          -p.size * 0.9,
          p.size * 0.5,
          -p.size * 0.8,
          -p.size * 0.6,
          0,
          -p.size
        );
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [burst]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 ${burst ? 'z-[55]' : 'z-[5]'}`}
    />
  );
}

export function FantasyOverlay({ enabled, burstKey = 0 }: FantasyOverlayProps) {
  useEffect(() => {
    const widget = document.getElementById('live2d-widget');

    if (!enabled) {
      if (widget) {
        widget.style.display = 'none';
      }
      return;
    }

    if (widget) {
      widget.style.display = 'block';
      return;
    }

    if (window.__ruoyuLive2dLoaded) {
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-ruoyu-live2d="true"]'
    );

    const initWidget = () => {
      if (!window.L2Dwidget || window.__ruoyuLive2dLoaded) return;
      window.__ruoyuLive2dLoaded = true;
      try {
        window.L2Dwidget.init({
          model: {
            jsonPath:
              'https://unpkg.com/live2d-widget-model-miku@1.0.5/assets/miku.model.json',
            scale: 1,
          },
          display: {
            position: 'right',
            width: 140,
            height: 280,
            hOffset: 0,
            vOffset: -20,
          },
          mobile: {
            show: true,
            scale: 0.48,
          },
          react: {
            opacityDefault: 0.95,
            opacityOnHover: 0.25,
          },
        });
      } catch {
        // Ignore third-party widget initialization errors
      }
    };

    if (existingScript) {
      initWidget();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/live2d-widget@3.1.4/lib/L2Dwidget.min.js';
    script.async = true;
    script.dataset.ruoyuLive2d = 'true';
    script.onload = initWidget;
    document.body.appendChild(script);
  }, [enabled]);

  return (
    <AnimatePresence>
      {enabled && (
        <motion.div
          key="fantasy-sakura"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="pointer-events-none fixed inset-0 z-[5]"
        >
          <SakuraCanvas />
        </motion.div>
      )}
      {burstKey > 0 && (
        <motion.div
          key={`sakura-burst-${burstKey}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="pointer-events-none fixed inset-0 z-[55]"
        >
          <SakuraCanvas burst />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
