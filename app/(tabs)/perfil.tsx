import { BadgeCheck, LogOut, Store } from 'lucide-react-native';
import { Alert, Pressable, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';
import { MERCHANT_CATEGORY_LABELS } from '@/types';
import { useAuth } from '@/providers/AuthProvider';

export default function PerfilScreen() {
  const { merchant, isDemo, isConfigured, user, signOut } = useAuth();

  const onSignOut = () => {
    Alert.alert('Cerrar sesión', '¿Salir de RedAlmacén?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Salir',
        style: 'destructive',
        onPress: () => void signOut(),
      },
    ]);
  };

  return (
    <View className="flex-1 bg-brand-surface px-4 pt-3">
      <View className="mb-4 rounded-2xl border border-brand-border bg-brand-card p-5">
        <View className="mb-4 flex-row items-center gap-3">
          <View className="h-14 w-14 items-center justify-center rounded-2xl bg-brand-surface">
            <Store size={28} color={Brand.colors.primary} />
          </View>
          <View className="flex-1">
            <AppText variant="title">
              {merchant?.businessName ?? 'Sin comercio aún'}
            </AppText>
            <AppText variant="caption">
              {merchant
                ? `${MERCHANT_CATEGORY_LABELS[merchant.category]} · ${merchant.comuna}`
                : user?.email ?? 'Completa tu ficha'}
            </AppText>
          </View>
        </View>

        {merchant?.verificationStatus === 'verified' ? (
          <View className="mb-3 flex-row items-center gap-2 rounded-xl bg-brand-surface px-3 py-2">
            <BadgeCheck size={18} color={Brand.colors.primary} />
            <AppText variant="caption" className="text-brand-ink">
              Comercio verificado
              {isDemo ? ' (demo)' : ''}
            </AppText>
          </View>
        ) : (
          <View className="mb-3 rounded-xl bg-brand-surface px-3 py-2">
            <AppText variant="caption">
              Verificación pendiente — e-RUT / patente comercial
            </AppText>
          </View>
        )}

        {merchant?.addressLine ? (
          <AppText variant="body" className="text-brand-muted">
            {merchant.addressLine}
          </AppText>
        ) : null}

        {!isConfigured ? (
          <AppText variant="caption" className="mt-3">
            Modo local: configura Supabase en .env para cuentas reales.
          </AppText>
        ) : null}
      </View>

      <AppButton
        label="Cerrar sesión"
        variant="ghost"
        onPress={onSignOut}
        className="mb-3"
      />

      <Pressable onPress={onSignOut} className="flex-row items-center justify-center gap-2 py-2">
        <LogOut size={16} color={Brand.colors.muted} />
        <AppText variant="caption">Salir de {Brand.name}</AppText>
      </Pressable>
    </View>
  );
}
