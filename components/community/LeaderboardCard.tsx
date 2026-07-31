import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';
import type { LeaderboardEntry } from '@/types';

const MEDAL_COLORS = ['#D4AF37', '#A8A9AD', '#B08D57'];

type Props = {
  entries: LeaderboardEntry[];
  onPressEntry?: (merchantId: string) => void;
};

export function LeaderboardCard({ entries, onPressEntry }: Props) {
  return (
    <View className="rounded-2xl border border-brand-border bg-brand-card p-4">
      <AppText variant="label" className="mb-3 text-brand-primary">
        🏆 Ranking del barrio
      </AppText>
      <View className="gap-2.5">
        {entries.slice(0, 5).map((entry, idx) => (
          <Pressable
            key={entry.merchantId}
            disabled={!onPressEntry}
            onPress={() => onPressEntry?.(entry.merchantId)}
            className={`flex-row items-center gap-3 rounded-xl px-2 py-2 ${
              entry.isMe ? 'bg-brand-primary/8' : ''
            }`}
          >
            <View
              className="h-7 w-7 items-center justify-center rounded-full"
              style={{
                backgroundColor:
                  idx < 3 ? `${MEDAL_COLORS[idx]}33` : Brand.colors.surface,
              }}
            >
              <AppText
                variant="caption"
                className="font-sans-bold"
                style={{ color: idx < 3 ? MEDAL_COLORS[idx] : Brand.colors.muted }}
              >
                {idx + 1}
              </AppText>
            </View>
            <View className="flex-1">
              <AppText
                variant="body"
                className={`text-[15px] ${entry.isMe ? 'font-sans-bold' : ''}`}
                numberOfLines={1}
              >
                {entry.isMe ? 'Tú' : entry.businessName}
              </AppText>
              <AppText variant="caption">
                {entry.levelName} · {entry.comuna}
              </AppText>
            </View>
            <AppText variant="title" className="text-base text-brand-primary">
              {entry.points}
            </AppText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
