import type { Element } from '../engine/constants';

export const colors = {
  background: '#FAF7F2',
  card: '#FFFFFF',
  ink: '#1F1B16',
  muted: '#6E665C',
  border: '#E6DFD4',
  accent: '#A23B2A',
  accentText: '#FFFFFF',
};

/** Traditional element colors, tuned for contrast on a light background. */
export const elementColors: Record<Element, string> = {
  wood: '#2F7D4A',
  fire: '#C23B30',
  earth: '#A0702A',
  metal: '#6B7280',
  water: '#1F5A8C',
};

export const spacing = (n: number) => n * 4;
