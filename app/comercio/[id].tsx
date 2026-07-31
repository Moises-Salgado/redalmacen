import { Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import {
  BadgeCheck,
  Package,
  Share2,
  ShieldAlert,
  Store,
  UserPlus,
  UserRoundCheck,
  Users,
} from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, Share, View } from 'react-native';

import { AchievementBadgeTile } from '@/components/gamification/AchievementBadgeTile';
import { LevelPill } from '@/components/gamification/LevelPill';
import { RatingStars } from '@/components/gamification/RatingStars';
import { StatCard } from '@/components/gamification/StatCard';
import { RateMerchantSheet } from '@/components/community/RateMerchantSheet';
import { AppText } from '@/components/ui/AppText';
import { findDemoMerchant } from '@/constants/demoDirectory';
import { BADGES, computeUnlockedBadgeIds, levelProgress } from '@/constants/gamification';
import { Brand } from '@/constants/theme';
import { formatRelativeTimeEs } from '@/lib/format';
import { useAuth } from '@/providers/AuthProvider';
import { useGamification } from '@/providers/GamificationProvider';
import { followsService } from '@/services/follows';
import { reviewsService, summarizeReviews } from '@/services/reviews';
import { MERCHANT_CATEGORY_LABELS, type Review } from '@/types';

export default function MerchantProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { merchant: myMerchant } = useAuth();
  const { state: myGamification, grant } = useGamification();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [following, setFollowing] = useState(false);
  const [rateOpen, setRateOpen] = useState(false);

  const isMe = Boolean(myMerchant && id === myMerchant.id);
  const demo = !isMe ? findDemoMerchant(id ?? '') : undefined;

  const businessName = isMe
    ? myMerchant?.businessName ?? 'Tu comercio'
    : demo?.businessName ?? 'Comercio de la red';
  const comuna = isMe ? myMerchant?.comuna ?? '—' : demo?.comuna ?? '—';
  const categoryLabel = isMe
    ? myMerchant
      ? MERCHANT_CATEGORY_LABELS[myMerchant.category]
      : '—'
    : demo
      ? MERCHANT_CATEGORY_LABELS[demo.category]
      : 'Comercio';
  const verified = isMe ? myMerchant?.verificationStatus === 'verified' : Boolean(demo?.verified);
  const points = isMe ? myGamification.points : demo?.points ?? 0;
  const avatarColor = isMe ? Brand.colors.primary : demo?.avatarColor ?? Brand.colors.muted;

  const stats = isMe
    ? myGamification.stats
    : {
        alertsEmitted: demo?.stats.alertsEmitted ?? 0,
        comprasJoined: demo?.stats.comprasJoined ?? 0,
        itemsPublished: demo?.stats.itemsPublished ?? 0,
        reviewsWritten: 0,
        fiveStarReceived: 0,
        communityActions: demo?.stats.communityActions ?? 0,
        verified: Boolean(demo?.verified),
      };

  const { current: currentLevel, next: nextLevel, progress } = useMemo(
    () => levelProgress(points),
    [points],
  );

  const summary = useMemo(() => summarizeReviews(reviews), [reviews]);

  const unlockedBadgeIds = useMemo(() => {
    if (isMe) return myGamification.unlockedBadgeIds;
    const fiveStarReceived = reviews.some((r) => r.rating === 5) ? 1 : 0;
    return computeUnlockedBadgeIds(
      { ...stats, fiveStarReceived },
      { count: 0, lastActiveDate: null },
    );
  }, [isMe, myGamification.unlockedBadgeIds, reviews, stats]);

  const baseFollowers = demo?.followers ?? 0;
  const followerCount = baseFollowers + (following ? 1 : 0);

  const load = useCallback(async () => {
    if (!id) return;
    const rows = await reviewsService.listForMerchant(id);
    setReviews(rows);
    if (!isMe) {
      const isFollowing = await followsService.isFollowing(id);
      setFollowing(isFollowing);
    }
  }, [id, isMe]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const onToggleFollow = async () => {
    if (!id) return;
    const nowFollowing = await followsService.toggle(id);
    setFollowing(nowFollowing);
    if (nowFollowing) {
      void grant('follow_merchant');
    }
  };

  const onShare = async () => {
    try {
      await Share.share({
        title: businessName,
        message: `Conoce ${businessName} en RedAlmacén — ${categoryLabel} en ${comuna}. Nivel ${currentLevel.name} 🏆`,
      });
    } catch {
      // el usuario canceló el share sheet
    }
  };

  return (
    <View className="flex-1 bg-brand-surface">
      <Stack.Screen options={{ title: businessName }} />
      <ScrollView contentContainerClassName="gap-3 px-4 pb-10 pt-4">
        <View className="items-center rounded-2xl border border-brand-border bg-brand-card p-5">
          <View
            className="mb-3 h-20 w-20 items-center justify-center rounded-full"
            style={{ backgroundColor: `${avatarColor}22` }}
          >
            <AppText variant="display" className="text-3xl" style={{ color: avatarColor }}>
              {businessName.slice(0, 1)}
            </AppText>
          </View>

          <View className="mb-1 flex-row items-center gap-1.5">
            <AppText variant="title" className="text-lg">
              {businessName}
            </AppText>
            {verified ? <BadgeCheck size={18} color={Brand.colors.primary} /> : null}
          </View>
          <AppText variant="caption" className="mb-3">
            {categoryLabel} · {comuna}
          </AppText>

          <View className="mb-3 flex-row flex-wrap items-center justify-center gap-2">
            <LevelPill levelName={currentLevel.name} points={points} color={currentLevel.color} />
            {summary.count > 0 ? (
              <View className="flex-row items-center gap-1.5 self-start rounded-full bg-brand-surface px-3 py-1.5">
                <RatingStars value={summary.average} size={13} />
                <AppText variant="caption" className="font-sans-medium">
                  {summary.average.toFixed(1)} ({summary.count})
                </AppText>
              </View>
            ) : null}
            {!isMe ? (
              <View className="flex-row items-center gap-1.5 self-start rounded-full bg-brand-surface px-3 py-1.5">
                <Users size={13} color={Brand.colors.muted} />
                <AppText variant="caption" className="font-sans-medium">
                  {followerCount} seguidores
                </AppText>
              </View>
            ) : null}
          </View>

          {nextLevel ? (
            <View className="mb-4 w-full">
              <View className="mb-1.5 h-2 overflow-hidden rounded-full bg-brand-surface">
                <View
                  className="h-2 rounded-full"
                  style={{
                    width: `${Math.round(progress * 100)}%`,
                    backgroundColor: currentLevel.color,
                  }}
                />
              </View>
              <AppText variant="caption" className="text-center">
                {nextLevel.minPoints - points} pts para {nextLevel.name}
              </AppText>
            </View>
          ) : null}

          <View className="w-full flex-row gap-3">
            {!isMe ? (
              <Pressable
                onPress={onToggleFollow}
                className={`flex-1 flex-row items-center justify-center gap-2 rounded-xl px-4 py-3 ${
                  following ? 'border border-brand-border bg-brand-surface' : 'bg-brand-primary'
                }`}
              >
                {following ? (
                  <UserRoundCheck size={16} color={Brand.colors.ink} />
                ) : (
                  <UserPlus size={16} color="#FFFFFF" />
                )}
                <AppText
                  variant="title"
                  className={`text-sm ${following ? 'text-brand-ink' : 'text-white'}`}
                >
                  {following ? 'Siguiendo' : 'Seguir'}
                </AppText>
              </Pressable>
            ) : null}
            <Pressable
              onPress={onShare}
              className={`flex-row items-center justify-center gap-2 rounded-xl border border-brand-border bg-brand-card px-4 py-3 ${
                isMe ? 'flex-1' : ''
              }`}
            >
              <Share2 size={16} color={Brand.colors.primary} />
              <AppText variant="title" className="text-sm text-brand-ink">
                Compartir
              </AppText>
            </Pressable>
          </View>
        </View>

        <View className="flex-row gap-3">
          <StatCard
            label="Alertas emitidas"
            value={stats.alertsEmitted}
            Icon={ShieldAlert}
            color={Brand.colors.sos}
          />
          <StatCard
            label="Compras juntas"
            value={stats.comprasJoined}
            Icon={Package}
            color={Brand.colors.primary}
          />
          <StatCard
            label="Avisos publicados"
            value={stats.itemsPublished}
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
                unlocked={unlockedBadgeIds.includes(badge.id)}
              />
            ))}
          </View>
        </View>

        <View className="rounded-2xl border border-brand-border bg-brand-card p-4">
          <View className="mb-3 flex-row items-center justify-between">
            <AppText variant="label" className="text-brand-primary">
              Evaluaciones {summary.count > 0 ? `(${summary.count})` : ''}
            </AppText>
            {!isMe ? (
              <Pressable onPress={() => setRateOpen(true)}>
                <AppText variant="caption" className="font-sans-medium text-brand-accent">
                  Calificar
                </AppText>
              </Pressable>
            ) : null}
          </View>

          {reviews.length === 0 ? (
            <AppText variant="caption">
              {isMe
                ? 'Aún no tienes evaluaciones. Interactúa en la red para recibir las primeras.'
                : 'Este comercio todavía no tiene evaluaciones.'}
            </AppText>
          ) : (
            <View className="gap-3">
              {reviews.slice(0, 5).map((review) => (
                <View key={review.id} className="rounded-xl bg-brand-surface px-3 py-3">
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
          )}
        </View>
      </ScrollView>

      <RateMerchantSheet
        visible={rateOpen}
        target={id ? { merchantId: id, businessName } : null}
        onClose={() => setRateOpen(false)}
        onSubmit={async (payload) => {
          const result = await reviewsService.add({
            reviewerId: myMerchant?.id ?? 'demo-merchant-1',
            targetMerchantId: payload.merchantId,
            rating: payload.rating,
            comment: payload.comment,
          });
          if (result.ok) {
            void grant('write_review');
            void load();
          }
          return { ok: result.ok, message: result.message };
        }}
      />
    </View>
  );
}
