import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  ACTION_LABELS,
  ACTION_POINTS,
  BADGES,
  computeUnlockedBadgeIds,
  levelForPoints,
} from '@/constants/gamification';
import type {
  GamificationActionId,
  GamificationHistoryEntry,
  GamificationState,
  GamificationStats,
  GamificationStreak,
} from '@/types';

const STORAGE_KEY = 'redalmacen.gamification.v1';

export type GamificationEvent =
  | { kind: 'points'; label: string; points: number }
  | { kind: 'badge'; id: string; name: string; description: string }
  | { kind: 'levelup'; name: string; color: string };

export function createEmptyGamificationState(): GamificationState {
  return {
    points: 0,
    history: [],
    unlockedBadgeIds: [],
    stats: {
      alertsEmitted: 0,
      comprasJoined: 0,
      itemsPublished: 0,
      reviewsWritten: 0,
      fiveStarReceived: 0,
      communityActions: 0,
      verified: false,
    },
    streak: { count: 0, lastActiveDate: null },
  };
}

async function readState(): Promise<GamificationState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyGamificationState();
    const parsed = JSON.parse(raw) as Partial<GamificationState>;
    const empty = createEmptyGamificationState();
    return {
      points: parsed.points ?? empty.points,
      history: parsed.history ?? empty.history,
      unlockedBadgeIds: parsed.unlockedBadgeIds ?? empty.unlockedBadgeIds,
      stats: { ...empty.stats, ...parsed.stats },
      streak: { ...empty.streak, ...parsed.streak },
    };
  } catch {
    return createEmptyGamificationState();
  }
}

async function writeState(state: GamificationState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function applyStat(
  stats: GamificationStats,
  action: GamificationActionId,
): GamificationStats {
  switch (action) {
    case 'emit_alert':
      return { ...stats, alertsEmitted: stats.alertsEmitted + 1 };
    case 'join_compra':
      return { ...stats, comprasJoined: stats.comprasJoined + 1 };
    case 'publish_item':
      return { ...stats, itemsPublished: stats.itemsPublished + 1 };
    case 'write_review':
      return { ...stats, reviewsWritten: stats.reviewsWritten + 1 };
    case 'receive_5_star':
      return { ...stats, fiveStarReceived: stats.fiveStarReceived + 1 };
    case 'get_verified':
      return { ...stats, verified: true };
    case 'react_post':
    case 'create_post':
    case 'comment_post':
      return { ...stats, communityActions: stats.communityActions + 1 };
    default:
      return stats;
  }
}

function computeNextStreak(
  prev: GamificationStreak,
  action: GamificationActionId,
): GamificationStreak {
  if (action !== 'daily_open') return prev;
  const today = new Date().toISOString().slice(0, 10);
  if (prev.lastActiveDate === today) return prev;
  const yesterday = new Date(Date.now() - 86_400_000)
    .toISOString()
    .slice(0, 10);
  const count = prev.lastActiveDate === yesterday ? prev.count + 1 : 1;
  return { count, lastActiveDate: today };
}

async function applyAction(
  action: GamificationActionId,
): Promise<{ state: GamificationState; events: GamificationEvent[] }> {
  const prev = await readState();

  if (action === 'daily_open') {
    const today = new Date().toISOString().slice(0, 10);
    if (prev.streak.lastActiveDate === today) {
      return { state: prev, events: [] };
    }
  }

  const prevLevel = levelForPoints(prev.points);
  const prevBadgeSet = new Set(prev.unlockedBadgeIds);

  const stats = applyStat(prev.stats, action);
  const streak = computeNextStreak(prev.streak, action);
  const points = ACTION_POINTS[action];
  const nextPoints = prev.points + points;

  const entry: GamificationHistoryEntry = {
    id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    action,
    points,
    at: new Date().toISOString(),
  };
  const history = [entry, ...prev.history].slice(0, 50);
  const unlockedBadgeIds = computeUnlockedBadgeIds(stats, streak);

  const nextState: GamificationState = {
    points: nextPoints,
    history,
    stats,
    streak,
    unlockedBadgeIds,
  };
  await writeState(nextState);

  const events: GamificationEvent[] = [];
  if (points > 0) {
    events.push({ kind: 'points', label: ACTION_LABELS[action], points });
  }
  for (const id of unlockedBadgeIds) {
    if (!prevBadgeSet.has(id)) {
      const def = BADGES.find((b) => b.id === id);
      if (def) {
        events.push({
          kind: 'badge',
          id: def.id,
          name: def.name,
          description: def.description,
        });
      }
    }
  }
  const nextLevelDef = levelForPoints(nextPoints);
  if (nextLevelDef.id !== prevLevel.id) {
    events.push({
      kind: 'levelup',
      name: nextLevelDef.name,
      color: nextLevelDef.color,
    });
  }

  return { state: nextState, events };
}

export const gamificationService = {
  getState: readState,

  async grant(
    action: GamificationActionId,
  ): Promise<{ state: GamificationState; events: GamificationEvent[] }> {
    return applyAction(action);
  },

  async registerDailyOpen(): Promise<{
    state: GamificationState;
    events: GamificationEvent[];
  }> {
    return applyAction('daily_open');
  },

  async resetDemo(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEY);
  },
};
