import { BrandConfig } from '../types';

export function applyTheme(config: BrandConfig) {
  const root = document.documentElement;
  root.style.setProperty('--color-primary', config.primaryColor || '#1A1208');
  root.style.setProperty('--color-accent', config.accentColor || '#C49A3C');
  root.style.setProperty('--color-surface', config.surfaceColor || '#F7F3EE');
}
