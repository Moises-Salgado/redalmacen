/**
 * Utilidades geoespaciales hiperlocales (Chile).
 * Distancia Haversine en km — base para geofencing de alertas.
 */
const EARTH_RADIUS_KM = 6371;

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function distanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
}

export function isWithinRadius(
  originLat: number,
  originLon: number,
  targetLat: number,
  targetLon: number,
  radiusKm: number,
): boolean {
  return distanceKm(originLat, originLon, targetLat, targetLon) <= radiusKm;
}

/** Rumbo inicial en grados (0 = norte, 90 = este) de origen → destino. */
export function bearingDeg(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const y = Math.sin(toRad(lon2 - lon1)) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lon2 - lon1));
  const bearing = (Math.atan2(y, x) * 180) / Math.PI;
  return (bearing + 360) % 360;
}

/**
 * Proyecta un punto a coordenadas x/y normalizadas (-1..1) dentro de un
 * radar circular, con el origen en el centro y norte hacia arriba.
 * `distanceKm`/`radiusKm` mayor a 1 queda fuera del círculo visible.
 */
export function projectToRadar(
  distanceKmValue: number,
  bearingDegValue: number,
  radiusKm: number,
): { x: number; y: number; normalizedDistance: number } {
  const normalizedDistance = radiusKm > 0 ? distanceKmValue / radiusKm : 0;
  const rad = toRad(bearingDegValue);
  return {
    x: Math.sin(rad) * normalizedDistance,
    y: -Math.cos(rad) * normalizedDistance,
    normalizedDistance,
  };
}
