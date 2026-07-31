import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';
import { bearingDeg, distanceKm, projectToRadar } from '@/lib/geo';

export type RadarPoint = {
  id: string;
  label: string;
  color: string;
  latitude: number;
  longitude: number;
};

type Props = {
  origin: { latitude: number; longitude: number };
  radiusKm: number;
  points: RadarPoint[];
  onPressPoint?: (id: string) => void;
  size?: number;
};

/**
 * Radar esquemático de comercios cercanos: posiciona cada punto según su
 * distancia y rumbo real respecto al origen, sin depender de tiles de mapa
 * (no requiere API key ni módulos nativos nuevos).
 */
export function RadarMap({
  origin,
  radiusKm,
  points,
  onPressPoint,
  size = 300,
}: Props) {
  const half = size / 2;
  const dotSize = 34;

  return (
    <View
      className="items-center justify-center overflow-hidden rounded-full border border-brand-border bg-brand-surface"
      style={{ width: size, height: size }}
    >
      {/* Anillos de referencia */}
      <View
        className="absolute rounded-full border border-brand-border"
        style={{ width: size * 0.66, height: size * 0.66 }}
      />
      <View
        className="absolute rounded-full border border-brand-border"
        style={{ width: size * 0.33, height: size * 0.33 }}
      />

      {/* Yo (centro) */}
      <View
        className="absolute h-4 w-4 rounded-full border-2 border-white"
        style={{ backgroundColor: Brand.colors.primary }}
      />

      {points.map((point) => {
        const km = distanceKm(
          origin.latitude,
          origin.longitude,
          point.latitude,
          point.longitude,
        );
        const bearing = bearingDeg(
          origin.latitude,
          origin.longitude,
          point.latitude,
          point.longitude,
        );
        const { x, y, normalizedDistance } = projectToRadar(
          km,
          bearing,
          radiusKm,
        );
        if (normalizedDistance > 1) return null;

        const left = half + x * (half - dotSize / 2) - dotSize / 2;
        const top = half + y * (half - dotSize / 2) - dotSize / 2;

        return (
          <Pressable
            key={point.id}
            onPress={() => onPressPoint?.(point.id)}
            className="absolute items-center justify-center rounded-full border-2 border-white shadow-sm"
            style={{
              left,
              top,
              width: dotSize,
              height: dotSize,
              backgroundColor: point.color,
            }}
          >
            <AppText
              variant="title"
              className="text-[11px] text-white"
              numberOfLines={1}
            >
              {point.label.slice(0, 1)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
