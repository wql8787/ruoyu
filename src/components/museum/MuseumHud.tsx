import { Moon, Sun, Sunrise, Sunset, Volume2, VolumeX } from 'lucide-react';
import { SUN_PRESETS } from '../../data/museum';
import { useMuseum } from '../../context/MuseumContext';

interface MuseumHudProps {
  showLightButton?: boolean;
}

/**
 * Top-right ultra-minimal museum controls:
 * Strictly 2 semi-transparent circular icon buttons (Sound mute + 4-phase Light cycle).
 */
export function MuseumHud({ showLightButton = true }: MuseumHudProps) {
  const { muted, toggleMute, sunPreset, cycleSunPreset } = useMuseum();

  const LightIcon =
    sunPreset === 'morning'
      ? Sunrise
      : sunPreset === 'afternoon'
        ? Sun
        : sunPreset === 'dusk'
          ? Sunset
          : Moon;
  const lightLabel = SUN_PRESETS[sunPreset].label;

  return (
    <div className="fixed top-4 right-4 z-40 flex items-center gap-2.5 sm:top-5 sm:right-5">
      <button
        type="button"
        onClick={toggleMute}
        title={muted ? '开启声音' : '静音'}
        aria-label={muted ? '开启声音' : '静音'}
        aria-pressed={!muted}
        data-testid="hud-mute-btn"
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#20241f]/42 text-[#f6f2ea] backdrop-blur-md transition-colors duration-200 hover:border-white/45 hover:bg-[#20241f]/62 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e6cfa3]/70"
      >
        {muted ? (
          <VolumeX className="h-[17px] w-[17px] opacity-80" strokeWidth={1.5} />
        ) : (
          <Volume2 className="h-[17px] w-[17px] text-[#f3dba8]" strokeWidth={1.5} />
        )}
      </button>

      {showLightButton && (
        <button
          type="button"
          onClick={cycleSunPreset}
          title={`当前光温：${lightLabel}（点击切换）`}
          aria-label={`切换光温，当前：${lightLabel}`}
          data-light-preset={sunPreset}
          data-testid="hud-light-btn"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#20241f]/42 text-[#f6f2ea] backdrop-blur-md transition-colors duration-200 hover:border-white/45 hover:bg-[#20241f]/62 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e6cfa3]/70"
        >
          <LightIcon className="h-[17px] w-[17px]" strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}
