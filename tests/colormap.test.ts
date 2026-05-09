import { describe, it, expect } from 'vitest';
import { amplitudeToColor, rgbToHex, THEME_LABELS, THEME_ACCENT } from '../src/utils/colormap';
import type { ColorTheme } from '../src/types/wave';

const THEMES: ColorTheme[] = ['ocean', 'fire', 'plasma', 'matrix', 'grayscale', 'aurora'];

describe('amplitudeToColor', () => {
  it('returns a 3-tuple for every theme', () => {
    for (const theme of THEMES) {
      const result = amplitudeToColor(0, theme);
      expect(result).toHaveLength(3);
    }
  });

  it('all channel values are in [0, 255]', () => {
    for (const theme of THEMES) {
      for (const amp of [-1, -0.5, 0, 0.5, 1]) {
        const [r, g, b] = amplitudeToColor(amp, theme);
        expect(r).toBeGreaterThanOrEqual(0);
        expect(r).toBeLessThanOrEqual(255);
        expect(g).toBeGreaterThanOrEqual(0);
        expect(g).toBeLessThanOrEqual(255);
        expect(b).toBeGreaterThanOrEqual(0);
        expect(b).toBeLessThanOrEqual(255);
      }
    }
  });

  it('grayscale theme produces equal R, G, B channels', () => {
    for (const amp of [-1, 0, 1]) {
      const [r, g, b] = amplitudeToColor(amp, 'grayscale');
      expect(r).toBe(g);
      expect(g).toBe(b);
    }
  });

  it('grayscale at -1 is darker than at 1', () => {
    const [rLow] = amplitudeToColor(-1, 'grayscale');
    const [rHigh] = amplitudeToColor(1, 'grayscale');
    expect(rHigh).toBeGreaterThan(rLow);
  });

  it('matrix theme has dominant green channel at high amplitude', () => {
    const [r, g, b] = amplitudeToColor(1, 'matrix');
    expect(g).toBeGreaterThan(r);
    expect(g).toBeGreaterThan(b);
  });

  it('fire theme has dominant red channel at low-medium amplitude', () => {
    const [r, g, b] = amplitudeToColor(-0.5, 'fire');
    expect(r).toBeGreaterThan(g);
    expect(r).toBeGreaterThan(b);
  });

  it('amplitude clamps correctly: values outside [-1,1] behave like boundary', () => {
    // Extremely large amplitude should map the same as amplitude=1
    const [r1, g1, b1] = amplitudeToColor(1, 'ocean');
    const [r2, g2, b2] = amplitudeToColor(100, 'ocean');
    expect(r2).toBe(r1);
    expect(g2).toBe(g1);
    expect(b2).toBe(b1);
  });

  it('negative amplitude is distinct from positive amplitude for all themes', () => {
    for (const theme of THEMES) {
      const neg = amplitudeToColor(-0.8, theme);
      const pos = amplitudeToColor(0.8, theme);
      // At least one channel should differ
      const different = neg[0] !== pos[0] || neg[1] !== pos[1] || neg[2] !== pos[2];
      expect(different).toBe(true);
    }
  });
});

describe('rgbToHex', () => {
  it('converts pure red correctly', () => {
    expect(rgbToHex(255, 0, 0)).toBe('#ff0000');
  });

  it('converts pure green correctly', () => {
    expect(rgbToHex(0, 255, 0)).toBe('#00ff00');
  });

  it('converts pure blue correctly', () => {
    expect(rgbToHex(0, 0, 255)).toBe('#0000ff');
  });

  it('converts white correctly', () => {
    expect(rgbToHex(255, 255, 255)).toBe('#ffffff');
  });

  it('converts black correctly', () => {
    expect(rgbToHex(0, 0, 0)).toBe('#000000');
  });

  it('pads single-digit hex values correctly', () => {
    expect(rgbToHex(0, 16, 255)).toBe('#0010ff');
  });
});

describe('THEME_LABELS', () => {
  it('has a label for every theme', () => {
    for (const theme of THEMES) {
      expect(THEME_LABELS[theme]).toBeTruthy();
      expect(typeof THEME_LABELS[theme]).toBe('string');
    }
  });
});

describe('THEME_ACCENT', () => {
  it('has an accent color for every theme', () => {
    for (const theme of THEMES) {
      expect(THEME_ACCENT[theme]).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
});
