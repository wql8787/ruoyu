/**
 * Unified Physical Lighting & Day/Night Causal Engine for the Glass Museum.
 *
 * Continuous sunProgress in [0, 1] maps smoothly across four optical regimes:
 * - 0.00..0.28 Morning: low soft apricot sunlight, long rightward shadows, faint pastel dispersion
 * - 0.28..0.70 Afternoon: high-contrast golden angled sun, full rainbow spectrum, bright caustics
 * - 0.70..0.85 Dusk: low warm tangerine sunset, dramatically stretched shadows, fading warm spectrum
 * - 0.85..1.00 Night: direct sunlight completely extinguished (directSunStrength = 0),
 *              serene pale blue moonlight ambient + self-luminous vessels taking over.
 */

export type LightPhase = 'morning' | 'afternoon' | 'dusk' | 'night';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface PrismOpticalState {
  /** Strictly 0 when directSunStrength <= 0.05 (no sunlight => zero dispersion) */
  beamOpacity: number;
  /** Emission angle in degrees */
  beamAngleDeg: number;
  /** Relative length multiplier */
  lengthScale: number;
  /** Relative width multiplier */
  widthScale: number;
  /** Warm dusk shift in degrees for hue-rotate */
  hueShiftDeg: number;
  /** Subtle warm-amber bounce from neighboring 02_amber_ecg onto prism left facet */
  amberBounceOpacity: number;
  /** Subtle cool moonlight hairline along prism upper-right ridge */
  moonRimOpacity: number;
}

export interface LightPhysicsState {
  sunProgress: number;
  phase: LightPhase;
  /** Incident solar elevation angle in radians (0 = horizon, PI/2 = zenith) */
  sunAngle: number;
  /** Normalized solar elevation 0..1 */
  sunElevation: number;
  /** Direct directional sunlight strength 0..1 (strictly 0 at night >= 0.85) */
  directSunStrength: number;
  /** Night atmosphere weight 0..1 (0 in day, ramps through dusk, 1 at >= 0.88) */
  nightFactor: number;
  /** Morning softness weight 0..1 */
  morningFactor: number;
  /** Golden afternoon weight 0..1 */
  afternoonFactor: number;
  /** Warm orange dusk weight 0..1 */
  duskFactor: number;
  /** Ambient fill light RGB */
  ambientRgb: RgbColor;
  /** CSS rgb() string for ambient color */
  ambientColor: string;
  /** Directional beam tint RGB */
  beamRgb: RgbColor;
  /** Contact shadow horizontal offset in px (driven by -cos(sunAngle)) */
  shadowOffsetX: number;
  /** Contact shadow horizontal stretch scale (1.0..1.48 in low sun, 0.90 in night AO) */
  shadowScaleX: number;
  /** Contact shadow opacity */
  shadowOpacity: number;
  /** Background wall & plinth CSS filter */
  stageBgFilter: string;
  /** Base inherent vessel WebP filter (emissive overlays stay outside this layer!) */
  vesselBaseFilter: string;
  /** Mask opacity that softly damps baked-in daytime top-left specular glares at night */
  bakedHighlightDamper: number;
  /** Optical prism dispersion & night bounce parameters */
  prism: PrismOpticalState;
  /** Golden underwater caustic strength (0 at night) */
  causticStrength: number;
  /** Caustic horizontal offset in % relative to basin */
  causticShiftPct: number;
  /** Amber ECG night-lamp emission intensity (subtle in day, rich warm night-lamp at night) */
  amberNightLampStrength: number;
  /** Terrarium daytime phototropic base bend angle in degrees */
  sproutSunBendDeg: number;
  /** Terrarium nighttime nyctinasty sleep droop weight (0 = awake, 1 = sleeping/folded) */
  sproutSleepFactor: number;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerpRgb(a: RgbColor, b: RgbColor, t: number): RgbColor {
  return {
    r: Math.round(lerp(a.r, b.r, t)),
    g: Math.round(lerp(a.g, b.g, t)),
    b: Math.round(lerp(a.b, b.b, t)),
  };
}

export function getLightPhase(sunProgress: number): LightPhase {
  const p = clamp(sunProgress, 0, 1);
  if (p < 0.28) return 'morning';
  if (p < 0.7) return 'afternoon';
  if (p < 0.85) return 'dusk';
  return 'night';
}

const COLOR_MORNING: RgbColor = { r: 255, g: 229, b: 196 };
const COLOR_AFTERNOON: RgbColor = { r: 255, g: 220, b: 152 };
const COLOR_DUSK: RgbColor = { r: 252, g: 154, b: 84 };
const COLOR_NIGHT: RgbColor = { r: 122, g: 162, b: 214 };

export function computeLightPhysics(rawSunProgress: number): LightPhysicsState {
  const p = clamp(rawSunProgress, 0, 1);
  const phase = getLightPhase(p);

  // Smooth regime weights
  const morningFactor = 1 - smoothstep(0.18, 0.34, p);
  const duskFactor = smoothstep(0.64, 0.76, p) * (1 - smoothstep(0.81, 0.88, p));
  const nightFactor = smoothstep(0.73, 0.88, p);
  const afternoonFactor = clamp(
    smoothstep(0.22, 0.36, p) * (1 - smoothstep(0.66, 0.78, p)),
    0,
    1
  );

  // Direct sunlight strength: rises through morning, peaks in golden afternoon,
  // decays across dusk, and reaches STRICT 0 at p >= 0.85 (Night).
  let directSunStrength = 0;
  if (p < 0.28) {
    const t = p / 0.28;
    directSunStrength = lerp(0.42, 0.84, smoothstep(0, 1, t));
  } else if (p < 0.68) {
    // Broad golden afternoon peak centered around 0.50
    const dist = Math.abs(p - 0.5) / 0.22;
    directSunStrength = lerp(1.0, 0.84, clamp(dist * dist, 0, 1));
  } else if (p < 0.85) {
    // Smooth extinction toward dusk horizon -> strictly 0 at 0.85
    const t = (p - 0.68) / (0.85 - 0.68);
    directSunStrength = 0.84 * (1 - smoothstep(0, 1, t));
  } else {
    directSunStrength = 0;
  }

  // Solar elevation & incident angle (upper-left museum window -> right-down cast)
  // Morning: low 20..36 deg; Afternoon: 36..58 deg; Dusk: drops 36..12 deg; Night: 0
  let sunElevation = 0;
  if (p < 0.28) {
    sunElevation = lerp(0.24, 0.58, p / 0.28);
  } else if (p < 0.68) {
    const arch = Math.sin(((p - 0.28) / 0.4) * Math.PI);
    sunElevation = 0.58 + arch * 0.32; // peaks at 0.90
  } else if (p < 0.85) {
    sunElevation = lerp(0.58, 0.14, (p - 0.68) / 0.17);
  } else {
    sunElevation = 0;
  }

  // Incident angle in radians from horizontal-left (0.20 rad low -> 1.05 rad high)
  const sunAngle = lerp(0.2, 1.04, sunElevation);

  // Shadow geometry: driven by -cos(sunAngle) during day/dusk, contracts to centered AO at night
  // Because light enters from upper-left, shadow shifts right (+x) more strongly when sunAngle is low
  const directionalCos = Math.cos(sunAngle); // ~0.98 at low sun, ~0.50 at high sun
  const dayShadowOffsetX = 3.5 + directionalCos * 15.5 + duskFactor * 4.5;
  const shadowOffsetX = lerp(dayShadowOffsetX, 0, nightFactor);

  const dayShadowScaleX = 0.96 + directionalCos * 0.42 + duskFactor * 0.14;
  const shadowScaleX = lerp(dayShadowScaleX, 0.9, nightFactor);
  const shadowOpacity = lerp(0.42 + directSunStrength * 0.16, 0.36, nightFactor);

  // Ambient & beam RGB interpolation
  let ambientRgb: RgbColor;
  if (p < 0.35) {
    ambientRgb = lerpRgb(COLOR_MORNING, COLOR_AFTERNOON, smoothstep(0.14, 0.35, p));
  } else if (p < 0.76) {
    ambientRgb = lerpRgb(COLOR_AFTERNOON, COLOR_DUSK, smoothstep(0.62, 0.76, p));
  } else {
    ambientRgb = lerpRgb(COLOR_DUSK, COLOR_NIGHT, smoothstep(0.76, 0.89, p));
  }

  const beamRgb =
    p < 0.32
      ? lerpRgb({ r: 255, g: 236, b: 210 }, { r: 255, g: 226, b: 164 }, p / 0.32)
      : p < 0.78
        ? lerpRgb({ r: 255, g: 226, b: 164 }, { r: 255, g: 158, b: 92 }, smoothstep(0.6, 0.78, p))
        : COLOR_NIGHT;

  const ambientColor = `rgb(${ambientRgb.r}, ${ambientRgb.g}, ${ambientRgb.b})`;

  // Stage background & wall filter (separated from self-luminous elements; returns 'none' in neutral daytime
  // so Chromium renders stage-bg via the direct crisp native image path without offscreen FBO resampling!)
  const bgBrightness = lerp(
    lerp(1.03, 1.0, smoothstep(0.15, 0.55, p)) - duskFactor * 0.1,
    0.42,
    nightFactor
  );
  const bgSaturate = lerp(
    lerp(0.95, 1.02, smoothstep(0.15, 0.55, p)) + duskFactor * 0.14,
    0.72,
    nightFactor
  );
  const bgContrast = lerp(1.0, 1.07, nightFactor);
  const bgSepia = duskFactor * 0.16;
  const bgHue = lerp(0, 12, nightFactor) - duskFactor * 6;
  const bgParts: string[] = [];
  if (Math.abs(bgBrightness - 1) > 0.015) bgParts.push(`brightness(${bgBrightness.toFixed(3)})`);
  if (Math.abs(bgSaturate - 1) > 0.025) bgParts.push(`saturate(${bgSaturate.toFixed(3)})`);
  if (Math.abs(bgContrast - 1) > 0.01) bgParts.push(`contrast(${bgContrast.toFixed(3)})`);
  if (bgSepia > 0.01) bgParts.push(`sepia(${bgSepia.toFixed(3)})`);
  if (Math.abs(bgHue) > 0.5) bgParts.push(`hue-rotate(${bgHue.toFixed(1)}deg)`);
  const stageBgFilter = bgParts.length > 0 ? bgParts.join(' ') : 'none';

  // Inherent vessel WebP filter (returns 'none' in neutral daytime so glass vessels stay razor-sharp!)
  const vBrightness = lerp(
    lerp(1.02, 1.0, smoothstep(0.15, 0.55, p)) - duskFactor * 0.06,
    0.5,
    nightFactor
  );
  const vSaturate = lerp(
    lerp(0.96, 1.02, smoothstep(0.15, 0.55, p)) + duskFactor * 0.12,
    0.76,
    nightFactor
  );
  const vContrast = lerp(1.0, 1.08, nightFactor);
  const vHue = lerp(0, 10, nightFactor) - duskFactor * 4;
  const vParts: string[] = [];
  if (Math.abs(vBrightness - 1) > 0.015) vParts.push(`brightness(${vBrightness.toFixed(3)})`);
  if (Math.abs(vSaturate - 1) > 0.025) vParts.push(`saturate(${vSaturate.toFixed(3)})`);
  if (Math.abs(vContrast - 1) > 0.01) vParts.push(`contrast(${vContrast.toFixed(3)})`);
  if (Math.abs(vHue) > 0.5) vParts.push(`hue-rotate(${vHue.toFixed(1)}deg)`);
  const vesselBaseFilter = vParts.length > 0 ? vParts.join(' ') : 'none';

  // Silhouette-masked damper to suppress baked-in daytime top-left window glares at night
  const bakedHighlightDamper = clamp(nightFactor * 0.78 + duskFactor * 0.16, 0, 0.82);

  // Optical prism dispersion law: strictly ZERO dispersion when directSunStrength <= 0.05!
  const hasDirectSun = directSunStrength > 0.05;
  const prismStrength = hasDirectSun
    ? clamp((directSunStrength - 0.05) / 0.95, 0, 1)
    : 0;
  // Restrained, atmospheric optical dispersion (low-saturation museum realism, never neon)
  const prismBeamOpacity = hasDirectSun
    ? clamp(
        prismStrength * (0.64 + afternoonFactor * 0.28 + duskFactor * 0.32) * (1 - morningFactor * 0.14),
        0,
        0.92
      )
    : 0;
  // Exits gently across the quiet right wall rather than slashing down across the white stone shelf
  const prismAngleDeg = lerp(8, 17, sunElevation) - duskFactor * 5;
  const prismLengthScale = 0.9 + (1 - sunElevation) * 0.28 + duskFactor * 0.22;
  const prismWidthScale = 0.92 + afternoonFactor * 0.14 - morningFactor * 0.06 + duskFactor * 0.06;
  const prismHueShiftDeg = -duskFactor * 18 + morningFactor * 5;

  const prism: PrismOpticalState = {
    beamOpacity: prismBeamOpacity,
    beamAngleDeg: prismAngleDeg,
    lengthScale: prismLengthScale,
    widthScale: prismWidthScale,
    hueShiftDeg: prismHueShiftDeg,
    amberBounceOpacity: clamp(nightFactor * 0.88 + duskFactor * 0.26, 0, 0.95),
    moonRimOpacity: clamp(nightFactor * 0.75, 0, 0.8),
  };

  // Water basin golden underwater caustics (zero at night)
  const causticStrength = hasDirectSun
    ? clamp(directSunStrength * (0.58 + afternoonFactor * 0.42), 0, 1)
    : 0;
  const causticShiftPct = lerp(-4, 11, directionalCos) * (hasDirectSun ? 1 : 0);

  // Amber ECG night-lamp strength: restrained in daytime, warm focal light source in dusk/night
  const amberNightLampStrength = clamp(0.12 + duskFactor * 0.42 + nightFactor * 0.88, 0.12, 1);

  // Terrarium phototropism (day) & nyctinasty sleep posture (night)
  // Morning sun comes from left-low (-5deg), afternoon upright-left (-2.5deg), dusk drifts slightly right (+2deg), night settles to 0
  const dayPhototropicDeg = lerp(-5.5, 2.2, clamp(p / 0.82, 0, 1));
  const sproutSunBendDeg = lerp(dayPhototropicDeg, 0, nightFactor);
  const sproutSleepFactor = smoothstep(0.76, 0.9, p);

  return {
    sunProgress: p,
    phase,
    sunAngle,
    sunElevation,
    directSunStrength,
    nightFactor,
    morningFactor,
    afternoonFactor,
    duskFactor,
    ambientRgb,
    ambientColor,
    beamRgb,
    shadowOffsetX,
    shadowScaleX,
    shadowOpacity,
    stageBgFilter,
    vesselBaseFilter,
    bakedHighlightDamper,
    prism,
    causticStrength,
    causticShiftPct,
    amberNightLampStrength,
    sproutSunBendDeg,
    sproutSleepFactor,
  };
}

/** Sync derived light physics CSS custom properties onto :root */
export function applyLightPhysicsCssVars(state: LightPhysicsState): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement.style;
  root.setProperty('--sun-progress', state.sunProgress.toFixed(4));
  root.setProperty('--sun-angle', `${state.sunAngle.toFixed(4)}rad`);
  root.setProperty('--sun-elevation', state.sunElevation.toFixed(4));
  root.setProperty('--direct-sun-strength', state.directSunStrength.toFixed(4));
  root.setProperty('--night-factor', state.nightFactor.toFixed(4));
  root.setProperty('--dusk-factor', state.duskFactor.toFixed(4));
  root.setProperty('--ambient-color', state.ambientColor);
  root.setProperty('--shadow-offset-x', `${state.shadowOffsetX.toFixed(2)}px`);
  root.setProperty('--shadow-scale-x', state.shadowScaleX.toFixed(4));
  root.setProperty('--shadow-opacity', state.shadowOpacity.toFixed(4));
  root.setProperty('--amber-night-strength', state.amberNightLampStrength.toFixed(4));
}
