/**
 * Formato de tiempo relativo en español chileno (corto, legible).
 */
export function formatRelativeTimeEs(iso: string, now = Date.now()): string {
  const diffMs = now - new Date(iso).getTime();
  const minutes = Math.max(0, Math.floor(diffMs / 60000));

  if (minutes < 1) return 'Ahora';
  if (minutes < 60) return `Hace ${minutes} min`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hace ${hours} h`;

  const days = Math.floor(hours / 24);
  return `Hace ${days} d`;
}

export function formatDistanceLabel(meters: number): string {
  if (meters < 100) return '<100 m';
  if (meters < 1000) return `${Math.round(meters / 50) * 50} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

/** Demo Santiago centro — hasta conectar GPS real. */
export const DEMO_ORIGIN = {
  latitude: -33.4489,
  longitude: -70.6693,
} as const;
