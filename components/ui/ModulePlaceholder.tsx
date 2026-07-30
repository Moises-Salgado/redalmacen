import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';

type Props = {
  title: string;
  subtitle: string;
  pillar: 'A' | 'B' | 'C' | 'D';
};

/**
 * Placeholder de módulo mientras se construye cada pilar.
 */
export function ModulePlaceholder({ title, subtitle, pillar }: Props) {
  return (
    <View className="flex-1 items-center justify-center bg-brand-surface px-6">
      <AppText variant="label" className="mb-2 text-brand-primary">
        Pilar {pillar} · {Brand.name}
      </AppText>
      <AppText variant="display" className="mb-3 text-center text-2xl">
        {title}
      </AppText>
      <AppText variant="body" className="max-w-sm text-center text-brand-muted">
        {subtitle}
      </AppText>
    </View>
  );
}
