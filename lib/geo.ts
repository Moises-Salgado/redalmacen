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
