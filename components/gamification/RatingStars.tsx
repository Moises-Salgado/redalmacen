import { Star } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Brand } from '@/constants/theme';

type Props = {
  value: number;
  size?: number;
  color?: string;
  onChange?: (value: 1 | 2 | 3 | 4 | 5) => void;
};

/** Estrellas de calificación — de solo lectura o interactivas si hay onChange. */
export function RatingStars({
  value,
  size = 16,
  color = Brand.colors.accent,
  onChange,
}: Props) {
  const stars = [1, 2, 3, 4, 5] as const;

  return (
    <View className="flex-row items-center gap-0.5">
      {stars.map((n) => {
        const filled = n <= Math.round(value);
        const icon = (
          <Star size={size} color={color} fill={filled ? color : 'transparent'} />
        );
        if (!onChange) {
          return <View key={n}>{icon}</View>;
        }
        return (
          <Pressable
            key={n}
            hitSlop={8}
            accessibilityLabel={`${n} estrellas`}
            onPress={() => onChange(n)}
          >
            {icon}
          </Pressable>
        );
      })}
    </View>
  );
}
