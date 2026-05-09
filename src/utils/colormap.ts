import type { ColorTheme } from '../types/wave';

/** Maps a normalized amplitude in [-1, 1] to an RGB tuple [0-255, 0-255, 0-255]. */
export function amplitudeToColor(amplitude: number, theme: ColorTheme): [number, number, number] {
  const t = Math.max(0, Math.min(1, (amplitude + 1) * 0.5)); // normalize to [0,1]

  switch (theme) {
    case 'ocean':
      return oceanColor(t);
    case 'fire':
      return fireColor(t);
    case 'plasma':
      return plasmaColor(t);
    case 'matrix':
      return matrixColor(t);
    case 'grayscale':
      return grayscaleColor(t);
    case 'aurora':
      return auroraColor(t);
  }
}

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function oceanColor(t: number): [number, number, number] {
  // Deep navy (0) → mid blue (0.3) → cyan-white (0.5) → seafoam (0.7) → bright aqua (1)
  if (t < 0.25) {
    const u = t / 0.25;
    return [lerp(5, 10, u), lerp(10, 40, u), lerp(60, 120, u)];
  } else if (t < 0.5) {
    const u = (t - 0.25) / 0.25;
    return [lerp(10, 180, u), lerp(40, 220, u), lerp(120, 255, u)];
  } else if (t < 0.75) {
    const u = (t - 0.5) / 0.25;
    return [lerp(180, 80, u), lerp(220, 255, u), lerp(255, 255, u)];
  } else {
    const u = (t - 0.75) / 0.25;
    return [lerp(80, 0, u), lerp(255, 200, u), lerp(255, 255, u)];
  }
}

function fireColor(t: number): [number, number, number] {
  // Black (0) → deep red (0.25) → orange (0.5) → yellow (0.75) → white (1)
  if (t < 0.25) {
    const u = t / 0.25;
    return [lerp(5, 180, u), lerp(0, 15, u), lerp(0, 0, u)];
  } else if (t < 0.5) {
    const u = (t - 0.25) / 0.25;
    return [lerp(180, 255, u), lerp(15, 100, u), lerp(0, 0, u)];
  } else if (t < 0.75) {
    const u = (t - 0.5) / 0.25;
    return [lerp(255, 255, u), lerp(100, 220, u), lerp(0, 0, u)];
  } else {
    const u = (t - 0.75) / 0.25;
    return [lerp(255, 255, u), lerp(220, 255, u), lerp(0, 220, u)];
  }
}

function plasmaColor(t: number): [number, number, number] {
  // Dark purple → blue → magenta → pink → yellow
  if (t < 0.25) {
    const u = t / 0.25;
    return [lerp(13, 80, u), lerp(8, 20, u), lerp(135, 180, u)];
  } else if (t < 0.5) {
    const u = (t - 0.25) / 0.25;
    return [lerp(80, 190, u), lerp(20, 30, u), lerp(180, 160, u)];
  } else if (t < 0.75) {
    const u = (t - 0.5) / 0.25;
    return [lerp(190, 240, u), lerp(30, 100, u), lerp(160, 60, u)];
  } else {
    const u = (t - 0.75) / 0.25;
    return [lerp(240, 252, u), lerp(100, 232, u), lerp(60, 25, u)];
  }
}

function matrixColor(t: number): [number, number, number] {
  // Black (0) → dark green (0.35) → bright green (0.65) → white-green (1)
  if (t < 0.35) {
    const u = t / 0.35;
    return [0, lerp(5, 100, u), lerp(0, 10, u)];
  } else if (t < 0.65) {
    const u = (t - 0.35) / 0.30;
    return [lerp(0, 0, u), lerp(100, 220, u), lerp(10, 20, u)];
  } else {
    const u = (t - 0.65) / 0.35;
    return [lerp(0, 160, u), lerp(220, 255, u), lerp(20, 120, u)];
  }
}

function grayscaleColor(t: number): [number, number, number] {
  const v = lerp(8, 248, t);
  return [v, v, v];
}

function auroraColor(t: number): [number, number, number] {
  // Deep indigo → teal → bright green → gold
  if (t < 0.33) {
    const u = t / 0.33;
    return [lerp(20, 0, u), lerp(5, 180, u), lerp(80, 160, u)];
  } else if (t < 0.66) {
    const u = (t - 0.33) / 0.33;
    return [lerp(0, 50, u), lerp(180, 255, u), lerp(160, 80, u)];
  } else {
    const u = (t - 0.66) / 0.34;
    return [lerp(50, 255, u), lerp(255, 220, u), lerp(80, 40, u)];
  }
}

/** Converts [r, g, b] (0-255 each) to a CSS hex string. */
export function rgbToHex(r: number, g: number, b: number): string {
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export const THEME_LABELS: Record<ColorTheme, string> = {
  ocean: 'Ocean',
  fire: 'Fire',
  plasma: 'Plasma',
  matrix: 'Matrix',
  grayscale: 'Grayscale',
  aurora: 'Aurora',
};

export const THEME_ACCENT: Record<ColorTheme, string> = {
  ocean: '#38bdf8',
  fire: '#f97316',
  plasma: '#a855f7',
  matrix: '#22c55e',
  grayscale: '#94a3b8',
  aurora: '#34d399',
};
