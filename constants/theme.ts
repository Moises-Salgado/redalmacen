/**
 * RedAlmacén — design tokens (source of truth for brand)
 * Chile-first: confianza, urgencia operativa, comercio de barrio.
 */
export const Brand = {
  name: 'RedAlmacén',
  tagline: 'La red operativa de tu barrio',
  colors: {
    ink: '#0B1F1C',
    primary: '#0F6B63',
    secondary: '#1A8A80',
    accent: '#D97706',
    sos: '#C81E1E',
    surface: '#F3F7F6',
    muted: '#5C6F6B',
    border: '#D5E0DD',
    card: '#FFFFFF',
    white: '#FFFFFF',
  },
  radiiKm: [1, 3, 5] as const,
} as const;

export type AlertRadiusKm = (typeof Brand.radiiKm)[number];
