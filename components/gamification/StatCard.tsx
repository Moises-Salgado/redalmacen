import type { ShieldAlert } from 'lucide-react-native';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';

type Props = {
  label: string;
  value: number;
  Icon: typeof ShieldAlert;
  color: string;
};

export function StatCard({ label, value, Icon, color }: Props) {
  return (
    <View className="flex-1 items-center rounded-2xl border border-brand-border bg-brand-card px-2 py-3">
      <View
        className="mb-1.5 h-9 w-9 items-center justify-center rounded-full"
        style={{ backgroundColor: `${color}18` }}
      >
        <Icon size={16} color={color} />
      </View>
      <AppText variant="title" className="text-lg">
        {value}
      </AppText>
      <AppText
        variant="caption"
        className="text-center leading-4"
        numberOfLines={2}
      >
        {label}
      </AppText>
    </View>
  );
}
