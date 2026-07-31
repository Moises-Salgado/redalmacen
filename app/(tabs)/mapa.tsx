import { useRouter } from 'expo-router';
import { BadgeCheck, ChevronRight, MapPin } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';

import { RadiusSelector } from '@/components/alerts/RadiusSelector';
import { RadarMap } from '@/components/map/RadarMap';
import { AppText } from '@/components/ui/AppText';
import { Brand, type AlertRadiusKm } from '@/constants/theme';
import { DEMO_DIRECTORY, type DemoMerchantProfile } from '@/constants/demoDirectory';
import { formatDistanceLabel } from '@/lib/format';
import { distanceKm } from '@/lib/geo';
import { useAuth } from '@/providers/AuthProvider';
import { MERCHANT_CATEGORY_LABELS } from '@/types';

export default function MapaScreen() {
  const { merchant } = useAuth();
  const router = useRouter();
  const [radiusKm, setRadiusKm] = useState<AlertRadiusKm>(3);

  const origin = useMemo(
    () => ({
      latitude: merchant?.latitude ?? -33.5105,
      longitude: merchant?.longitude ?? -70.757,
    }),
    [merchant?.latitude, merchant?.longitude],
  );

  const nearby = useMemo(() => {
    return DEMO_DIRECTORY.map((m) => ({
      merchant: m,
      km: distanceKm(origin.latitude, origin.longitude, m.latitude, m.longitude),
    })).sort((a, b) => a.km - b.km);
  }, [origin]);

  const openProfile = (merchantId: string) => {
    router.push({ pathname: '/comercio/[id]', params: { id: merchantId } });
  };

  return (
    <View className="flex-1 bg-brand-surface">
      <FlatList
        data={nearby}
        keyExtractor={(item) => item.merchant.id}
        contentContainerClassName="gap-3 px-4 pb-32 pt-2"
        ListHeaderComponent={
          <View className="mb-2 gap-4">
            <View>
              <AppText variant="caption">Tu ubicación registrada</AppText>
              <AppText variant="title" className="mt-1">
                Comercios alrededor
              </AppText>
              <AppText variant="body" className="mt-1 text-brand-muted">
                Posiciones aproximadas según la dirección de cada comercio.
              </AppText>
            </View>

            <View className="items-center py-2">
              <RadarMap
                origin={origin}
                radiusKm={radiusKm}
                points={nearby.map(({ merchant: m }) => ({
                  id: m.id,
                  label: m.businessName,
                  color: m.avatarColor,
                  latitude: m.latitude,
                  longitude: m.longitude,
                }))}
                onPressPoint={openProfile}
              />
            </View>

            <View>
              <AppText variant="label" className="mb-2">
                Radio de búsqueda
              </AppText>
              <RadiusSelector value={radiusKm} onChange={setRadiusKm} />
            </View>

            <AppText variant="label" className="mt-1">
              Comercios de la red
            </AppText>
          </View>
        }
        renderItem={({ item }) => (
          <MerchantRow
            merchant={item.merchant}
            distanceLabel={formatDistanceLabel(item.km * 1000)}
            outOfRadius={item.km > radiusKm}
            onPress={() => openProfile(item.merchant.id)}
          />
        )}
      />
    </View>
  );
}

function MerchantRow({
  merchant,
  distanceLabel,
  outOfRadius,
  onPress,
}: {
  merchant: DemoMerchantProfile;
  distanceLabel: string;
  outOfRadius: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center gap-3 rounded-2xl border bg-brand-card p-3 active:opacity-90 ${
        outOfRadius ? 'border-brand-border opacity-60' : 'border-brand-border'
      }`}
    >
      <View
        className="h-11 w-11 items-center justify-center rounded-full"
        style={{ backgroundColor: `${merchant.avatarColor}22` }}
      >
        <AppText variant="title" className="text-sm" style={{ color: merchant.avatarColor }}>
          {merchant.businessName.slice(0, 1)}
        </AppText>
      </View>
      <View className="flex-1">
        <View className="flex-row items-center gap-1">
          <AppText variant="body" className="text-[15px] font-sans-medium" numberOfLines={1}>
            {merchant.businessName}
          </AppText>
          {merchant.verified ? (
            <BadgeCheck size={13} color={Brand.colors.primary} />
          ) : null}
        </View>
        <AppText variant="caption">
          {MERCHANT_CATEGORY_LABELS[merchant.category]} · {merchant.addressLine}
        </AppText>
      </View>
      <View className="items-end">
        <View className="flex-row items-center gap-1">
          <MapPin size={12} color={Brand.colors.muted} />
          <AppText variant="caption" className="font-sans-medium text-brand-ink">
            {distanceLabel}
          </AppText>
        </View>
        <ChevronRight size={16} color={Brand.colors.muted} />
      </View>
    </Pressable>
  );
}
