import { useFocusEffect, useRouter } from 'expo-router';
import { Store } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';

import { MarketplaceCard } from '@/components/marketplace/MarketplaceCard';
import {
  MarketplaceKindFilter,
  type MarketplaceFilter,
} from '@/components/marketplace/MarketplaceKindFilter';
import { MarketplaceDetailSheet } from '@/components/marketplace/MarketplaceDetailSheet';
import { PublishItemSheet } from '@/components/marketplace/PublishItemSheet';
import { RateMerchantSheet } from '@/components/community/RateMerchantSheet';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { findDemoMerchant } from '@/constants/demoDirectory';
import { Brand } from '@/constants/theme';
import { useAuth } from '@/providers/AuthProvider';
import { useGamification } from '@/providers/GamificationProvider';
import { marketplaceService } from '@/services/marketplace';
import { reviewsService } from '@/services/reviews';
import type { MarketplaceItem } from '@/types';

export default function MercadoScreen() {
  const { merchant, isDemo } = useAuth();
  const { grant } = useGamification();
  const router = useRouter();
  const comuna = merchant?.comuna ?? 'Maipú';
  const [filter, setFilter] = useState<MarketplaceFilter>('all');
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<MarketplaceItem | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [rateTarget, setRateTarget] = useState<{
    merchantId: string;
    businessName: string;
  } | null>(null);

  const load = useCallback(async () => {
    const rows = await marketplaceService.listByComuna(comuna, filter);
    setItems(rows);
  }, [comuna, filter]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const subtitle = useMemo(() => {
    if (items.length === 0) return `Sin avisos en ${comuna}`;
    return `${items.length} aviso${items.length === 1 ? '' : 's'} en ${comuna}`;
  }, [items.length, comuna]);

  return (
    <View className="flex-1 bg-brand-surface">
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await load();
              setRefreshing(false);
            }}
            tintColor={Brand.colors.primary}
          />
        }
        contentContainerClassName="gap-3 px-4 pb-32 pt-2"
        ListHeaderComponent={
          <View className="mb-1 gap-3">
            <View>
              <AppText variant="caption">
                {comuna}
                {isDemo ? ' · modo demo' : ''}
              </AppText>
              <AppText variant="title" className="mt-1">
                Marketplace del barrio
              </AppText>
              <AppText variant="body" className="mt-1 text-brand-muted">
                Maquinaria usada, liquidación de stock y servicios recomendados
                por la comunidad.
              </AppText>
            </View>
            <MarketplaceKindFilter value={filter} onChange={setFilter} />
            <AppText variant="caption">{subtitle}</AppText>
          </View>
        }
        ListEmptyComponent={
          <View className="items-center rounded-2xl border border-dashed border-brand-border bg-brand-card px-6 py-10">
            <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-brand-surface">
              <Store size={28} color={Brand.colors.primary} />
            </View>
            <AppText variant="title" className="mb-2 text-center">
              Aún no hay avisos
            </AppText>
            <AppText variant="body" className="text-center text-brand-muted">
              Sé el primero en publicar una vitrina, un lote o un técnico de
              confianza en {comuna}.
            </AppText>
          </View>
        }
        renderItem={({ item }) => (
          <MarketplaceCard item={item} onPress={() => setSelected(item)} />
        )}
      />

      <View className="absolute bottom-0 left-0 right-0 border-t border-brand-border bg-brand-card/95 px-4 pb-6 pt-3">
        <AppButton
          label="Publicar aviso"
          onPress={() => setPublishOpen(true)}
        />
      </View>

      <MarketplaceDetailSheet
        visible={Boolean(selected)}
        item={selected}
        onClose={() => setSelected(null)}
        onRate={
          selected
            ? () => {
                setRateTarget({
                  merchantId: selected.sellerId,
                  businessName:
                    findDemoMerchant(selected.sellerId)?.businessName ?? 'este comercio',
                });
                setSelected(null);
              }
            : undefined
        }
        onViewProfile={
          selected
            ? () => {
                const sellerId = selected.sellerId;
                setSelected(null);
                router.push({ pathname: '/comercio/[id]', params: { id: sellerId } });
              }
            : undefined
        }
      />

      <PublishItemSheet
        visible={publishOpen}
        onClose={() => setPublishOpen(false)}
        onSubmit={async (payload) => {
          if (!merchant) {
            return {
              ok: false,
              message: 'Necesitas un comercio para publicar.',
            };
          }
          const result = await marketplaceService.create({
            sellerId: merchant.id,
            kind: payload.kind,
            title: payload.title,
            description: payload.description,
            priceClp: payload.priceClp,
            region: merchant.region,
            comuna: merchant.comuna,
            latitude: merchant.latitude,
            longitude: merchant.longitude,
          });
          if (result.ok) {
            await load();
            void grant('publish_item');
          }
          return result;
        }}
      />

      <RateMerchantSheet
        visible={Boolean(rateTarget)}
        target={rateTarget}
        onClose={() => setRateTarget(null)}
        onSubmit={async (payload) => {
          const result = await reviewsService.add({
            reviewerId: merchant?.id ?? 'demo-merchant-1',
            targetMerchantId: payload.merchantId,
            rating: payload.rating,
            comment: payload.comment,
          });
          if (result.ok) {
            void grant('write_review');
          }
          return { ok: result.ok, message: result.message };
        }}
      />
    </View>
  );
}
