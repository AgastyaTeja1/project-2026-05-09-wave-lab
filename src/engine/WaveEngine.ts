import type { WaveSource } from '../types/wave';

/**
 * Computes the superposition amplitude of all wave sources at canvas pixel (px, py).
 *
 * Uses the 2D circular wave equation with amplitude decay:
 *   ψ = Σ A_i · decay(r_i) · cos(2π·f_i·t − k_i·r_i + φ_i)
 * where k_i = 2π·f_i / λ and λ is set so wavelength ≈ canvasWidth·0.15/f_i pixels.
 */
export function computeAmplitude(
  px: number,
  py: number,
  canvasWidth: number,
  canvasHeight: number,
  sources: WaveSource[],
  time: number
): number {
  let total = 0;

  for (const source of sources) {
    if (!source.active) continue;

    const sx = source.x * canvasWidth;
    const sy = source.y * canvasHeight;
    const dx = px - sx;
    const dy = py - sy;
    const distSq = dx * dx + dy * dy;
    const dist = Math.sqrt(distSq);

    // Wave number: wavelength = canvasWidth * 0.15 / frequency
    const k = (2 * Math.PI * source.frequency) / (canvasWidth * 0.15);

    // Amplitude decays as 1/sqrt(r) for 2D energy conservation, clamped near source
    const decay = dist < 2 ? 1.0 : 1.0 / Math.sqrt(dist * 0.018 + 1);

    total +=
      source.amplitude * decay * Math.cos(2 * Math.PI * source.frequency * time - k * dist + source.phase);
  }

  // Soft clip to [-1, 1]
  return Math.tanh(total * 0.8);
}

/**
 * Advances simulation time by dt seconds (scaled by speed).
 */
export function advanceTime(currentTime: number, dtSeconds: number, speed: number): number {
  return currentTime + dtSeconds * speed;
}

/**
 * Computes the dominant wavelength in pixels for a given source frequency.
 */
export function wavelengthPixels(frequency: number, canvasWidth: number): number {
  return (canvasWidth * 0.15) / frequency;
}

/**
 * Returns the theoretical constructive interference distance between two equal sources.
 * They constructively interfere at multiples of the wavelength apart.
 */
export function constructiveDistance(frequency: number, canvasWidth: number, n: number): number {
  return n * wavelengthPixels(frequency, canvasWidth);
}
