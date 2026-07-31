import { Pressable, ScrollView, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import {
  MARKETPLACE_KINDS,
  MARKETPLACE_KIND_LABELS,
  type MarketplaceKind,
} from '@/types';

export type MarketplaceFilter = MarketplaceKind | 'all';

type Props = {
  value: MarketplaceFilter;
  onChange: (value: MarketplaceFilter) => void;
};

const FILTERS: MarketplaceFilter[] = ['all', ...MARKETPLACE_KINDS];

export function MarketplaceKindFilter({ value, onChange }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2"
    >
      {FILTERS.map((filter) => {
        const selected = value === filter;
        const label =
          filter === 'all' ? 'Todo' : MARKETPLACE_KIND_LABELS[filter];
        return (
          <Pressable
            key={filter}
            onPress={() => onChange(filter)}
            className={`rounded-full border px-4 py-2 ${
              selected
                ? 'border-brand-primary bg-brand-primary'
                : 'border-brand-border bg-brand-card'
            }`}
          >
            <AppText
              variant="caption"
              className={selected ? 'font-sans-medium text-white' : 'text-brand-ink'}
            >
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
