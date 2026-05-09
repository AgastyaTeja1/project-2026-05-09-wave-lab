export type ColorTheme = 'ocean' | 'fire' | 'plasma' | 'matrix' | 'grayscale' | 'aurora';

export interface WaveSource {
  id: string;
  x: number; // normalized 0–1 (fraction of canvas width)
  y: number; // normalized 0–1 (fraction of canvas height)
  frequency: number; // Hz, range 0.5–8
  amplitude: number; // range 0–2
  phase: number; // radians 0–2π
  active: boolean;
  label: string;
}

export interface Preset {
  id: string;
  name: string;
  description: string;
  sources: Omit<WaveSource, 'id'>[];
  theme: ColorTheme;
}

export interface SimulationState {
  sources: WaveSource[];
  selectedId: string | null;
  isPlaying: boolean;
  speed: number; // multiplier 0.25–4
  colorTheme: ColorTheme;
  showGrid: boolean;
  showPhaseRings: boolean;
}
