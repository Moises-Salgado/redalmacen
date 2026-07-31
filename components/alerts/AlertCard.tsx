import { useState } from 'react';
import { Image, Modal, Pressable, View } from 'react-native';
import { X } from 'lucide-react-native';

import { AppText } from '@/components/ui/AppText';
import { ALERT_TYPE_META } from '@/constants/contentIcons';
import { Brand } from '@/constants/theme';
import { formatRelativeTimeEs } from '@/lib/format';
import { ALERT_TYPE_LABELS, type Alert } from '@/types';

type Props = {
  alert: Alert;
  distanceLabel?: string;
};

/**
 * Tarjeta del feed: tipo claro, distancia y tiempo — cero ruido.
 */
export function AlertCard({ alert, distanceLabel }: Props) {
  const meta = ALERT_TYPE_META[alert.type];
  const Icon = meta.Icon;
  const isUrgent = alert.type === 'sos' || alert.type === 'delito_en_curso';
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <View
      className={`rounded-2xl border bg-brand-card p-4 ${
        isUrgent ? 'border-brand-sos/40' : 'border-brand-border'
      }`}
      style={
        isUrgent
          ? { borderLeftWidth: 4, borderLeftColor: meta.color }
          : undefined
      }
    >
      <View className="mb-2 flex-row items-center gap-3">
        <View
          className="h-11 w-11 items-center justify-center rounded-full"
          style={{ backgroundColor: `${meta.color}18` }}
        >
          <Icon size={20} color={meta.color} />
        </View>
        <View className="flex-1">
          <AppText variant="label" style={{ color: meta.color }}>
            {ALERT_TYPE_LABELS[alert.type]}
          </AppText>
          <AppText variant="title" className="text-base leading-5">
            {alert.title}
          </AppText>
        </View>
        <View className="items-end">
          {distanceLabel ? (
            <AppText variant="caption" className="font-sans-medium text-brand-ink">
              {distanceLabel}
            </AppText>
          ) : null}
          <AppText variant="caption">
            {formatRelativeTimeEs(alert.createdAt)}
          </AppText>
        </View>
      </View>
      <AppText variant="body" className="text-[15px] leading-5 text-brand-muted">
        {alert.description}
      </AppText>

      {alert.evidencePath ? (
        <Pressable
          onPress={() => setPreviewOpen(true)}
          className="mt-3 overflow-hidden rounded-xl border border-brand-border"
        >
          <Image
            source={{ uri: alert.evidencePath }}
            className="h-40 w-full"
            resizeMode="cover"
          />
        </Pressable>
      ) : null}

      <Modal
        visible={previewOpen}
        animationType="fade"
        transparent
        onRequestClose={() => setPreviewOpen(false)}
      >
        <Pressable
          onPress={() => setPreviewOpen(false)}
          className="flex-1 items-center justify-center bg-black/90 px-4"
        >
          {alert.evidencePath ? (
            <Image
              source={{ uri: alert.evidencePath }}
              className="h-[70%] w-full"
              resizeMode="contain"
            />
          ) : null}
          <Pressable
            onPress={() => setPreviewOpen(false)}
            className="absolute right-5 top-14 h-10 w-10 items-center justify-center rounded-full bg-white/15"
          >
            <X size={20} color={Brand.colors.white} />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
