import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { MARKETPLACE_KIND_META } from '@/constants/contentIcons';
import { Brand } from '@/constants/theme';
import { formatRelativeTimeEs } from '@/lib/format';
import { formatClpCompact } from '@/lib/money';
import { MARKETPLACE_KIND_LABELS, type MarketplaceItem } from '@/types';

type Props = {
  item: MarketplaceItem;
  onPress: () => void;
};

export function MarketplaceCard({ item, onPress }: Props) {
  const meta = MARKETPLACE_KIND_META[item.kind];
  const Icon = meta.Icon;
  const urgent =
    item.kind === 'stock_liquidation' && Boolean(item.expiresAt);

  return (
    <Pressable
      onPress={onPress}
      className="rounded-2xl border border-brand-border bg-brand-card p-4 active:opacity-95"
      style={
        urgent
          ? { borderLeftWidth: 4, borderLeftColor: Brand.colors.accent }
          : undefined
      }
    >
      <View className="mb-2 flex-row items-start gap-3">
        <View
          className="h-11 w-11 items-center justify-center rounded-full"
          style={{ backgroundColor: `${meta.color}18` }}
        >
          <Icon size={20} color={meta.color} />
        </View>
        <View className="flex-1">
          <AppText variant="label" style={{ color: meta.color }}>
            {MARKETPLACE_KIND_LABELS[item.kind]}
            {urgent ? ' · fecha corta' : ''}
          </AppText>
          <AppText variant="title" className="text-base leading-5">
            {item.title}
          </AppText>
        </View>
        <AppText variant="caption">
          {formatRelativeTimeEs(item.createdAt)}
        </AppText>
      </View>

      <AppText
        variant="body"
        className="mb-3 text-[15px] leading-5 text-brand-muted"
        numberOfLines={2}
      >
        {item.description}
      </AppText>

      <View className="flex-row items-end justify-between">
        <AppText variant="title" className="text-brand-primary">
          {item.kind === 'service'
            ? `Desde ${formatClpCompact(item.priceClp)}`
            : formatClpCompact(item.priceClp)}
        </AppText>
        <AppText variant="caption">{item.comuna}</AppText>
      </View>
    </Pressable>
  );
}
