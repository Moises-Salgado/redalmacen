import { Shield } from 'lucide-react-native';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';

type Props = {
  radiusKm: number;
};

/**
 * Empty state calmado: no asusta, invita a cuidar la red.
 */
export function AlertsEmptyState({ radiusKm }: Props) {
  return (
    <View className="items-center rounded-2xl border border-dashed border-brand-border bg-brand-card px-6 py-10">
      <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-brand-surface">
        <Shield size={28} color={Brand.colors.primary} />
      </View>
      <AppText variant="title" className="mb-2 text-center">
        Todo tranquilo por ahora
      </AppText>
      <AppText variant="body" className="text-center text-brand-muted">
        No hay alertas activas en {radiusKm} km. Si ves algo raro, avisa a tus
        vecinos con un toque — la red responde rápido.
      </AppText>
    </View>
  );
}
