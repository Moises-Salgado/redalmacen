import { useFocusEffect, useRouter } from 'expo-router';
import {
  BadgeCheck,
  Clock3,
  ExternalLink,
  Flame,
  LogOut,
  Package,
  Share2,
  ShieldAlert,
  Store,
} from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Share, View } from 'react-native';

import { AchievementBadgeTile } from '@/components/gamification/AchievementBadgeTile';
import { LevelPill } from '@/components/gamification/LevelPill';
import { RatingStars } from '@/components/gamification/RatingStars';
import { StatCard } from '@/components/gamification/StatCard';
import { MerchantOnboardingSheet } from '@/components/merchant/MerchantOnboardingSheet';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { DEMO_MERCHANT } from '@/constants/demo';
import { BADGES, levelProgress } from '@/constants/gamification';
import { Brand } from '@/constants/theme';
import { formatRelativeTimeEs } from '@/lib/format';
import { useAuth } from '@/providers/AuthProvider';
import { useGamification } from '@/providers/GamificationProvider';
import { reviewsService, summarizeReviews } from '@/services/reviews';
import { MERCHANT_CATEGORY_LABELS, type Review } from '@/types';

export default function PerfilScreen() {
  const {
    merchant,
    isDemo,
    isConfigured,
    user,
    signOut,
    setMerchantLocal,
  } = useAuth();
  const { state, grant } = useGamification();
  const router = useRouter();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);

  const merchantId = merchant?.id ?? null;

  const loadReviews = useCallback(async () => {
    if (!merchantId) {
      setReviews([]);
      return;
    }
    const rows = await reviewsService.listForMerchant(merchantId);
    setReviews(rows);
    if (
      rows.some((r) => r.rating === 5) &&
      state.stats.fiveStarReceived === 0
    ) {
      void grant('receive_5_star');
    }
  }, [merchantId, state.stats.fiveStarReceived, grant]);

  useFocusEffect(
    useCallback(() => {
      void loadReviews();
    }, [loadReviews]),
  );

  const summary = useMemo(() => summarizeReviews(reviews), [reviews]);
  const { current: currentLevel, next: nextLevel, progress } = useMemo(
    () => levelProgress(state.points),
    [state.points],
  );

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

  const userId = user?.id ?? (isDemo ? DEMO_MERCHANT.userId : '');
  const verified = merchant?.verificationStatus === 'verified';
  const pending = merchant?.verificationStatus === 'pending';

  const onShareProfile = async () => {
    if (!merchant) return;
    try {
      await Share.share({
        title: merchant.businessName,
        message: `Conoce ${merchant.businessName} en RedAlmacén — ${MERCHANT_CATEGORY_LABELS[merchant.category]} en ${merchant.comuna}. Nivel ${currentLevel.name} 🏆`,
      });
    } catch {
      // el usuario canceló el share sheet
    }
  };

  return (
    <View className="flex-1 bg-brand-surface">
      <ScrollView contentContainerClassName="gap-3 px-4 pb-10 pt-3">
        <View className="rounded-2xl border border-brand-border bg-brand-card p-5">
          <View className="mb-3 flex-row items-center gap-3">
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
                  : user?.email ?? 'Completa tu ficha para usar la red'}
              </AppText>
            </View>
          </View>

          <View className="mb-3 flex-row flex-wrap items-center gap-2">
            <LevelPill
              levelName={currentLevel.name}
              points={state.points}
              color={currentLevel.color}
            />
            {state.streak.count > 0 ? (
              <View className="flex-row items-center gap-1.5 self-start rounded-full bg-brand-accent/15 px-3 py-1.5">
                <Flame size={14} color={Brand.colors.accent} />
                <AppText
                  variant="caption"
                  className="font-sans-medium"
                  style={{ color: Brand.colors.accent }}
                >
                  Racha de {state.streak.count} día
                  {state.streak.count === 1 ? '' : 's'}
                </AppText>
              </View>
            ) : null}
            {summary.count > 0 ? (
              <View className="flex-row items-center gap-1.5 self-start rounded-full bg-brand-surface px-3 py-1.5">
                <RatingStars value={summary.average} size={13} />
                <AppText variant="caption" className="font-sans-medium">
                  {summary.average.toFixed(1)} ({summary.count})
                </AppText>
              </View>
            ) : null}
          </View>

          {nextLevel ? (
            <View className="mb-4">
              <View className="mb-1.5 h-2 overflow-hidden rounded-full bg-brand-surface">
                <View
                  className="h-2 rounded-full"
                  style={{
                    width: `${Math.round(progress * 100)}%`,
                    backgroundColor: currentLevel.color,
                  }}
                />
              </View>
              <AppText variant="caption">
                {nextLevel.minPoints - state.points} pts para {nextLevel.name}
              </AppText>
            </View>
          ) : (
            <AppText variant="caption" className="mb-4">
              ¡Nivel máximo alcanzado! Eres una leyenda del barrio.
            </AppText>
          )}

          {verified ? (
            <View className="mb-3 flex-row items-center gap-2 rounded-xl bg-brand-surface px-3 py-2">
              <BadgeCheck size={18} color={Brand.colors.primary} />
              <AppText variant="caption" className="flex-1 text-brand-ink">
                Comercio verificado
                {isDemo ? ' (demo)' : ''}
              </AppText>
            </View>
          ) : pending && merchant ? (
            <View className="mb-3 flex-row items-center gap-2 rounded-xl bg-brand-surface px-3 py-2">
              <Clock3 size={18} color={Brand.colors.accent} />
              <AppText variant="caption" className="flex-1 text-brand-ink">
                Verificación pendiente — agrega e-RUT y patente
              </AppText>
            </View>
          ) : (
            <View className="mb-3 rounded-xl bg-brand-surface px-3 py-2">
              <AppText variant="caption">
                Registra tu local con e-RUT y patente comercial para generar
                confianza en la red.
              </AppText>
            </View>
          )}

          {merchant?.addressLine ? (
            <AppText variant="body" className="mb-2 text-brand-muted">
              {merchant.addressLine}
            </AppText>
          ) : null}

          {merchant?.erutNumber ? (
            <AppText variant="caption" className="mb-1">
              e-RUT: {merchant.erutNumber}
            </AppText>
          ) : null}
          {merchant?.commercialPatent ? (
            <AppText variant="caption">
              Patente: {merchant.commercialPatent}
            </AppText>
          ) : null}

          {!isConfigured ? (
            <AppText variant="caption" className="mt-3">
              Modo local: configura Supabase en .env para cuentas reales.
            </AppText>
          ) : null}
        </View>

        <View className="flex-row gap-3">
          <StatCard
            label="Alertas emitidas"
            value={state.stats.alertsEmitted}
            Icon={ShieldAlert}
            color={Brand.colors.sos}
          />
          <StatCard
            label="Compras juntas"
            value={state.stats.comprasJoined}
            Icon={Package}
            color={Brand.colors.primary}
          />
          <StatCard
            label="Avisos publicados"
            value={state.stats.itemsPublished}
            Icon={Store}
            color={Brand.colors.secondary}
          />
        </View>

        <View className="rounded-2xl border border-brand-border bg-brand-card p-4">
          <AppText variant="label" className="mb-3 text-brand-primary">
            Insignias
          </AppText>
          <View className="flex-row flex-wrap gap-2.5">
            {BADGES.map((badge) => (
              <AchievementBadgeTile
                key={badge.id}
                name={badge.name}
                description={badge.description}
                unlocked={state.unlockedBadgeIds.includes(badge.id)}
              />
            ))}
          </View>
        </View>

        {reviews.length > 0 ? (
          <View className="rounded-2xl border border-brand-border bg-brand-card p-4">
            <AppText variant="label" className="mb-3 text-brand-primary">
              Evaluaciones recientes
            </AppText>
            <View className="gap-3">
              {reviews.slice(0, 3).map((review) => (
                <View
                  key={review.id}
                  className="rounded-xl bg-brand-surface px-3 py-3"
                >
                  <View className="mb-1 flex-row items-center justify-between">
                    <RatingStars value={review.rating} size={14} />
                    <AppText variant="caption">
                      {formatRelativeTimeEs(review.createdAt)}
                    </AppText>
                  </View>
                  <AppText variant="body" className="text-[15px] text-brand-muted">
                    {review.comment}
                  </AppText>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {merchant ? (
          <View className="flex-row gap-3">
            <Pressable
              onPress={() =>
                router.push({ pathname: '/comercio/[id]', params: { id: merchant.id } })
              }
              className="flex-1 flex-row items-center justify-center gap-2 rounded-xl border border-brand-border bg-brand-card px-4 py-3"
            >
              <ExternalLink size={16} color={Brand.colors.primary} />
              <AppText variant="caption" className="font-sans-medium text-brand-ink">
                Ver mi perfil público
              </AppText>
            </Pressable>
            <Pressable
              onPress={onShareProfile}
              className="flex-1 flex-row items-center justify-center gap-2 rounded-xl border border-brand-border bg-brand-card px-4 py-3"
            >
              <Share2 size={16} color={Brand.colors.primary} />
              <AppText variant="caption" className="font-sans-medium text-brand-ink">
                Compartir
              </AppText>
            </Pressable>
          </View>
        ) : null}

        <AppButton
          label={
            merchant
              ? verified
                ? 'Editar ficha del comercio'
                : 'Completar / verificar comercio'
              : 'Dar de alta mi comercio'
          }
          onPress={() => setSheetOpen(true)}
        />

        <AppButton
          label="Cerrar sesión"
          variant="ghost"
          onPress={onSignOut}
        />

        <Pressable
          onPress={onSignOut}
          className="flex-row items-center justify-center gap-2 py-2"
        >
          <LogOut size={16} color={Brand.colors.muted} />
          <AppText variant="caption">Salir de {Brand.name}</AppText>
        </Pressable>
      </ScrollView>

      <MerchantOnboardingSheet
        visible={sheetOpen}
        userId={userId}
        isDemo={isDemo}
        initial={merchant}
        onClose={() => setSheetOpen(false)}
        onSaved={(next) => {
          const wasVerified = merchant?.verificationStatus === 'verified';
          setMerchantLocal(next);
          if (next.verificationStatus === 'verified' && !wasVerified) {
            void grant('get_verified');
          }
        }}
      />
    </View>
  );
}
