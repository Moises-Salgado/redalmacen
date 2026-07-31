import { useCallback, useState } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { PurchaseCard } from '@/components/purchases/PurchaseCard';
import { ReserveSheet } from '@/components/purchases/ReserveSheet';
import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';
import { useAuth } from '@/providers/AuthProvider';
import { useGamification } from '@/providers/GamificationProvider';
import { purchasesService } from '@/services/purchases';
import type { GroupPurchase } from '@/types';

export default function ComprasScreen() {
  const { merchant, isDemo } = useAuth();
  const { grant } = useGamification();
  const comuna = merchant?.comuna ?? 'Maipú';
  const [items, setItems] = useState<GroupPurchase[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<GroupPurchase | null>(null);

  const load = useCallback(async () => {
    const rows = await purchasesService.listOpenByComuna(comuna);
    setItems(rows);
  }, [comuna]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <View className="flex-1 bg-brand-surface">
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Brand.colors.primary}
          />
        }
        contentContainerClassName="gap-3 px-4 pb-8 pt-2"
        ListHeaderComponent={
          <View className="mb-2 gap-1">
            <AppText variant="caption">
              {comuna}
              {isDemo ? ' · modo demo' : ''}
            </AppText>
            <AppText variant="title">Compra Junta</AppText>
            <AppText variant="body" className="text-brand-muted">
              Junta volumen con tu comuna y paga precio de fábrica. Toca una
              oferta para reservar cajas.
            </AppText>
          </View>
        }
        ListEmptyComponent={
          <View className="rounded-2xl border border-dashed border-brand-border bg-brand-card px-5 py-8">
            <AppText variant="title" className="mb-2 text-center">
              Aún no hay ofertas aquí
            </AppText>
            <AppText variant="body" className="text-center text-brand-muted">
              Cuando un proveedor abra Compra Junta en {comuna}, aparecerá con
              su barra de progreso.
            </AppText>
          </View>
        }
        renderItem={({ item }) => (
          <PurchaseCard purchase={item} onPress={() => setSelected(item)} />
        )}
      />

      <ReserveSheet
        visible={Boolean(selected)}
        purchase={selected}
        onClose={() => setSelected(null)}
        onConfirm={async (units) => {
          if (!selected) return { ok: false, message: 'Sin oferta' };
          const result = await purchasesService.reserve(selected.id, units);
          if (result.ok) {
            await load();
            void grant('join_compra');
          }
          return result;
        }}
      />
    </View>
  );
}
