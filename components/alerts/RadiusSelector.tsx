import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand, type AlertRadiusKm } from '@/constants/theme';

type Props = {
  value: AlertRadiusKm;
  onChange: (radius: AlertRadiusKm) => void;
};

/**
 * Selector de radio hiperlocal — 1 toque, legible bajo presión.
 */
export function RadiusSelector({ value, onChange }: Props) {
  return (
    <View className="flex-row gap-2">
      {Brand.radiiKm.map((km) => {
        const selected = value === km;
        return (
          <Pressable
            key={km}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(km)}
            className={`flex-1 items-center rounded-xl border px-3 py-2.5 ${
              selected
                ? 'border-brand-primary bg-brand-primary'
                : 'border-brand-border bg-brand-card'
            }`}
          >
            <AppText
              variant="title"
              className={`text-sm ${selected ? 'text-white' : 'text-brand-ink'}`}
            >
              {km} km
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
