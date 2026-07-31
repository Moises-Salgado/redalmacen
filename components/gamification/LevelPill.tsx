import { Trophy } from 'lucide-react-native';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';

type Props = {
  levelName: string;
  points: number;
  color: string;
};

export function LevelPill({ levelName, points, color }: Props) {
  return (
    <View
      className="flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5"
      style={{ backgroundColor: `${color}1A` }}
    >
      <Trophy size={14} color={color} />
      <AppText variant="caption" className="font-sans-medium" style={{ color }}>
        {levelName} · {points} pts
      </AppText>
    </View>
  );
}
