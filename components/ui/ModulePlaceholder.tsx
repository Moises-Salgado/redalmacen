import { Package, Store, Users } from 'lucide-react-native';
import { View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';

type Props = {
  pillar: 'B' | 'C' | 'D';
  title: string;
  subtitle: string;
  cta?: string;
};

const ICONS = {
  B: Package,
  C: Store,
  D: Users,
} as const;

/**
 * Placeholder de módulo con jerarquía clara (no “página vacía”).
 */
export function ModulePlaceholder({ pillar, title, subtitle, cta }: Props) {
  const Icon = ICONS[pillar];

  return (
    <View className="flex-1 bg-brand-surface px-6 pt-8">
      <View className="mb-6 h-14 w-14 items-center justify-center rounded-2xl bg-brand-card border border-brand-border">
        <Icon size={26} color={Brand.colors.primary} />
      </View>
      <AppText variant="label" className="mb-2 text-brand-primary">
        Próximamente · Pilar {pillar}
      </AppText>
      <AppText variant="display" className="mb-3 text-2xl">
        {title}
      </AppText>
      <AppText variant="body" className="mb-8 max-w-md text-brand-muted">
        {subtitle}
      </AppText>
      {cta ? <AppButton label={cta} variant="ghost" disabled /> : null}
    </View>
  );
}
