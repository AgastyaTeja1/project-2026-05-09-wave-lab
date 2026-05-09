import type { Preset } from '../types/wave';

export const PRESETS: Preset[] = [
  {
    id: 'single',
    name: 'Single Source',
    description: 'One circular wave expanding outward',
    theme: 'ocean',
    sources: [
      { x: 0.5, y: 0.5, frequency: 2, amplitude: 1.2, phase: 0, active: true, label: 'S1' },
    ],
  },
  {
    id: 'double-slit',
    name: 'Double Slit',
    description: "Classic Young's double-slit interference",
    theme: 'plasma',
    sources: [
      { x: 0.5, y: 0.38, frequency: 3, amplitude: 1, phase: 0, active: true, label: 'S1' },
      { x: 0.5, y: 0.62, frequency: 3, amplitude: 1, phase: 0, active: true, label: 'S2' },
    ],
  },
  {
    id: 'triple',
    name: 'Triple Sources',
    description: 'Three sources forming a diffraction grating',
    theme: 'aurora',
    sources: [
      { x: 0.5, y: 0.25, frequency: 2.5, amplitude: 0.9, phase: 0, active: true, label: 'S1' },
      { x: 0.5, y: 0.5, frequency: 2.5, amplitude: 0.9, phase: 0, active: true, label: 'S2' },
      { x: 0.5, y: 0.75, frequency: 2.5, amplitude: 0.9, phase: 0, active: true, label: 'S3' },
    ],
  },
  {
    id: 'antiphase',
    name: 'Anti-Phase',
    description: 'Two sources 180° out of phase — destructive node between them',
    theme: 'fire',
    sources: [
      { x: 0.35, y: 0.5, frequency: 2, amplitude: 1, phase: 0, active: true, label: 'S1' },
      { x: 0.65, y: 0.5, frequency: 2, amplitude: 1, phase: Math.PI, active: true, label: 'S2' },
    ],
  },
  {
    id: 'chorus',
    name: 'Chorus',
    description: 'Five sources in a ring creating radial symmetry',
    theme: 'matrix',
    sources: Array.from({ length: 5 }, (_, i) => ({
      x: 0.5 + 0.22 * Math.cos((i * 2 * Math.PI) / 5),
      y: 0.5 + 0.22 * Math.sin((i * 2 * Math.PI) / 5),
      frequency: 3,
      amplitude: 0.8,
      phase: 0,
      active: true,
      label: `S${i + 1}`,
    })),
  },
  {
    id: 'beats',
    name: 'Beat Frequencies',
    description: 'Two sources at slightly different frequencies — watch the beat pattern emerge',
    theme: 'ocean',
    sources: [
      { x: 0.35, y: 0.5, frequency: 2, amplitude: 1, phase: 0, active: true, label: 'S1' },
      { x: 0.65, y: 0.5, frequency: 2.5, amplitude: 1, phase: 0, active: true, label: 'S2' },
    ],
  },
];
