import { describe, it, expect } from 'vitest';
import {
  computeAmplitude,
  advanceTime,
  wavelengthPixels,
  constructiveDistance,
} from '../src/engine/WaveEngine';
import type { WaveSource } from '../src/types/wave';

function makeSource(overrides: Partial<WaveSource> = {}): WaveSource {
  return {
    id: 'test-id',
    x: 0.5,
    y: 0.5,
    frequency: 2,
    amplitude: 1,
    phase: 0,
    active: true,
    label: 'S1',
    ...overrides,
  };
}

const W = 800;
const H = 550;

describe('computeAmplitude', () => {
  it('returns 0 with no sources', () => {
    const amp = computeAmplitude(400, 275, W, H, [], 0);
    expect(amp).toBe(0);
  });

  it('returns non-zero amplitude at source location', () => {
    const source = makeSource({ x: 0.5, y: 0.5 });
    const amp = computeAmplitude(400, 275, W, H, [source], 0);
    // At the source center at t=0, cos(0) = 1, so amplitude should be positive
    expect(amp).toBeGreaterThan(0);
  });

  it('output is bounded within [-1, 1]', () => {
    const sources = [
      makeSource({ x: 0.3, y: 0.4, amplitude: 2 }),
      makeSource({ id: 's2', x: 0.7, y: 0.6, amplitude: 2 }),
      makeSource({ id: 's3', x: 0.5, y: 0.5, amplitude: 2 }),
    ];
    for (let t = 0; t < 10; t += 0.1) {
      for (let px = 0; px < W; px += 100) {
        for (let py = 0; py < H; py += 100) {
          const amp = computeAmplitude(px, py, W, H, sources, t);
          expect(amp).toBeGreaterThanOrEqual(-1);
          expect(amp).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it('inactive source contributes zero amplitude', () => {
    const activeSource = makeSource({ x: 0.5, y: 0.5, amplitude: 1 });
    const inactiveSource = makeSource({ id: 's2', x: 0.3, y: 0.3, amplitude: 5, active: false });
    const ampActive = computeAmplitude(400, 275, W, H, [activeSource], 0);
    const ampBoth = computeAmplitude(400, 275, W, H, [activeSource, inactiveSource], 0);
    expect(ampBoth).toBeCloseTo(ampActive, 5);
  });

  it('two in-phase sources at equal distance produce higher amplitude than one', () => {
    // Both sources equidistant from center point (200, 275)
    const s1 = makeSource({ x: 0.125, y: 0.5 }); // x=100, y=275
    const s2 = makeSource({ id: 's2', x: 0.375, y: 0.5 }); // x=300, y=275
    // Measure at the midpoint x=200
    const ampOne = Math.abs(computeAmplitude(200, 275, W, H, [s1], 0));
    const ampTwo = Math.abs(computeAmplitude(200, 275, W, H, [s1, s2], 0));
    expect(ampTwo).toBeGreaterThan(ampOne);
  });

  it('amplitude decays with distance from source', () => {
    const source = makeSource({ x: 0.5, y: 0.5, frequency: 1 });
    // Measure near source and far from it (avoid crossing zero by using time=0)
    const nearAmp = Math.abs(computeAmplitude(410, 275, W, H, [source], 0));
    const farAmp = Math.abs(computeAmplitude(700, 275, W, H, [source], 0));
    expect(nearAmp).toBeGreaterThanOrEqual(farAmp);
  });

  it('amplitude at t=0 and t=full_period match for a single source', () => {
    const source = makeSource({ x: 0.5, y: 0.5, frequency: 2 });
    const period = 1 / 2; // 0.5 seconds
    const px = 500;
    const py = 300;
    const amp0 = computeAmplitude(px, py, W, H, [source], 0);
    const amp1 = computeAmplitude(px, py, W, H, [source], period);
    expect(amp0).toBeCloseTo(amp1, 4);
  });

  it('phase shift of π produces opposite sign amplitude', () => {
    const px = 500;
    const py = 300;
    const s0 = makeSource({ x: 0.5, y: 0.5, phase: 0, amplitude: 1 });
    const sPi = makeSource({ x: 0.5, y: 0.5, phase: Math.PI, amplitude: 1 });
    const amp0 = computeAmplitude(px, py, W, H, [s0], 0);
    const ampPi = computeAmplitude(px, py, W, H, [sPi], 0);
    // Should be approximately opposite
    expect(amp0 * ampPi).toBeLessThanOrEqual(0);
  });
});

describe('advanceTime', () => {
  it('advances time by dt * speed', () => {
    const result = advanceTime(0, 0.016, 1);
    expect(result).toBeCloseTo(0.016, 5);
  });

  it('speed multiplier scales time advance', () => {
    const t1 = advanceTime(0, 0.016, 2);
    const t2 = advanceTime(0, 0.016, 1);
    expect(t1).toBeCloseTo(t2 * 2, 5);
  });

  it('accumulates over multiple ticks', () => {
    let t = 0;
    for (let i = 0; i < 10; i++) {
      t = advanceTime(t, 0.016, 1);
    }
    expect(t).toBeCloseTo(0.16, 4);
  });
});

describe('wavelengthPixels', () => {
  it('returns positive wavelength for valid frequency', () => {
    const λ = wavelengthPixels(2, 800);
    expect(λ).toBeGreaterThan(0);
  });

  it('higher frequency produces shorter wavelength', () => {
    const λ1 = wavelengthPixels(1, 800);
    const λ2 = wavelengthPixels(4, 800);
    expect(λ2).toBeLessThan(λ1);
  });

  it('wavelength scales with canvas width', () => {
    const λ400 = wavelengthPixels(2, 400);
    const λ800 = wavelengthPixels(2, 800);
    expect(λ800).toBeCloseTo(λ400 * 2, 5);
  });
});

describe('constructiveDistance', () => {
  it('returns n times the wavelength', () => {
    const λ = wavelengthPixels(2, 800);
    expect(constructiveDistance(2, 800, 1)).toBeCloseTo(λ, 5);
    expect(constructiveDistance(2, 800, 3)).toBeCloseTo(3 * λ, 5);
  });

  it('returns 0 for n=0', () => {
    expect(constructiveDistance(2, 800, 0)).toBe(0);
  });
});
