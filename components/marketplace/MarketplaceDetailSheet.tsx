import { BadgeCheck, ChevronRight, MessageCircle, Star, X } from 'lucide-react-native';
import { Alert, Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { findDemoMerchant } from '@/constants/demoDirectory';
import { Brand } from '@/constants/theme';
import { formatRelativeTimeEs } from '@/lib/format';
import { formatClpCompact } from '@/lib/money';
import {
  MARKETPLACE_KIND_LABELS,
  type MarketplaceItem,
} from '@/types';

type Props = {
  visible: boolean;
  item: MarketplaceItem | null;
  onClose: () => void;
  onRate?: () => void;
  onViewProfile?: () => void;
};

export function MarketplaceDetailSheet({
  visible,
  item,
  onClose,
  onRate,
  onViewProfile,
}: Props) {
  const insets = useSafeAreaInsets();

  if (!item) return null;

  const seller = findDemoMerchant(item.sellerId);

  const onContact = () => {
    Alert.alert(
      'Contactar al comercio',
      'En la versión completa abrirás chat o WhatsApp del vendedor. Por ahora, anota el aviso y coordina en tu red.',
      [{ text: 'Entendido' }],
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/40">
        <Pressable className="flex-1" onPress={onClose} />
        <View
          className="rounded-t-3xl bg-brand-card px-5 pt-4"
          style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
        >
          <View className="mb-3 flex-row items-start justify-between">
            <View className="flex-1 pr-3">
              <AppText variant="label" className="text-brand-primary">
                {MARKETPLACE_KIND_LABELS[item.kind]} · {item.comuna}
              </AppText>
              <AppText variant="title">{item.title}</AppText>
            </View>
            <Pressable
              onPress={onClose}
              className="h-10 w-10 items-center justify-center rounded-full bg-brand-surface"
            >
              <X size={20} color={Brand.colors.ink} />
            </Pressable>
          </View>

          <AppText variant="display" className="mb-3 text-2xl text-brand-primary">
            {item.kind === 'service'
              ? `Desde ${formatClpCompact(item.priceClp)}`
              : formatClpCompact(item.priceClp)}
          </AppText>

          <AppText variant="body" className="mb-4 text-brand-muted">
            {item.description}
          </AppText>

          <View className="mb-5 rounded-2xl bg-brand-surface px-4 py-3">
            <AppText variant="caption">
              Publicado {formatRelativeTimeEs(item.createdAt).toLowerCase()}
            </AppText>
            {item.expiresAt ? (
              <AppText variant="caption" className="mt-1 text-brand-accent">
                Disponible hasta {new Date(item.expiresAt).toLocaleDateString('es-CL')}
              </AppText>
            ) : null}
          </View>

          {seller && onViewProfile ? (
            <Pressable
              onPress={onViewProfile}
              className="mb-4 flex-row items-center gap-3 rounded-2xl border border-brand-border bg-brand-surface px-3 py-3"
            >
              <View
                className="h-10 w-10 items-center justify-center rounded-full"
                style={{ backgroundColor: `${seller.avatarColor}22` }}
              >
                <AppText variant="title" className="text-sm" style={{ color: seller.avatarColor }}>
                  {seller.businessName.slice(0, 1)}
                </AppText>
              </View>
              <View className="flex-1">
                <View className="flex-row items-center gap-1">
                  <AppText variant="body" className="text-[15px] font-sans-medium" numberOfLines={1}>
                    {seller.businessName}
                  </AppText>
                  {seller.verified ? (
                    <BadgeCheck size={13} color={Brand.colors.primary} />
                  ) : null}
                </View>
                <AppText variant="caption">Ver perfil del vendedor</AppText>
              </View>
              <ChevronRight size={18} color={Brand.colors.muted} />
            </Pressable>
          ) : null}

          <AppButton label="Quiero contactar" onPress={onContact} />
          {onRate ? (
            <AppButton
              label="Calificar vendedor"
              variant="ghost"
              className="mt-2"
              onPress={onRate}
            />
          ) : null}
          <Pressable
            onPress={onContact}
            className="mt-3 flex-row items-center justify-center gap-2 py-2"
          >
            <MessageCircle size={16} color={Brand.colors.muted} />
            <AppText variant="caption">Respuesta entre comerciantes de la red</AppText>
          </Pressable>
          {onRate ? (
            <View className="mt-1 flex-row items-center justify-center gap-1.5">
              <Star size={12} color={Brand.colors.accent} />
              <AppText variant="caption">
                Evalúa para ayudar a la reputación de la red
              </AppText>
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}
