import { Award, Lock } from 'lucide-react-native';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';

type Props = {
  name: string;
  description: string;
  unlocked: boolean;
};

export function AchievementBadgeTile({ name, description, unlocked }: Props) {
  return (
    <View
      className={`w-[31%] items-center rounded-2xl border p-3 ${
        unlocked
          ? 'border-brand-primary/30 bg-brand-primary/5'
          : 'border-brand-border bg-brand-surface'
      }`}
    >
      <View
        className="mb-2 h-11 w-11 items-center justify-center rounded-full"
        style={{
          backgroundColor: unlocked ? `${Brand.colors.primary}1E` : '#E4E9E7',
        }}
      >
        {unlocked ? (
          <Award size={20} color={Brand.colors.primary} />
        ) : (
          <Lock size={18} color={Brand.colors.muted} />
        )}
      </View>
      <AppText
        variant="caption"
        className={`text-center font-sans-medium leading-4 ${
          unlocked ? 'text-brand-ink' : 'text-brand-muted'
        }`}
        numberOfLines={2}
      >
        {name}
      </AppText>
      <AppText
        variant="caption"
        className="mt-0.5 text-center leading-4"
        numberOfLines={2}
      >
        {unlocked ? description : '¿Cómo desbloquear?'}
      </AppText>
    </View>
  );
}
