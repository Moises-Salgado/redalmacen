import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import { LevelUpModal } from '@/components/gamification/LevelUpModal';
import { RewardToastHost, type ToastItem } from '@/components/gamification/RewardToastHost';
import { Brand } from '@/constants/theme';
import {
  createEmptyGamificationState,
  gamificationService,
  type GamificationEvent,
} from '@/services/gamification';
import type { GamificationActionId, GamificationState } from '@/types';

type GamificationContextValue = {
  state: GamificationState;
  loading: boolean;
  grant: (action: GamificationActionId) => Promise<void>;
};

const GamificationContext = createContext<GamificationContextValue | null>(null);

export function GamificationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GamificationState>(createEmptyGamificationState());
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [levelUp, setLevelUp] = useState<{ name: string; color: string } | null>(null);

  const handleEvents = useCallback((events: GamificationEvent[]) => {
    for (const event of events) {
      if (event.kind === 'levelup') {
        setLevelUp({ name: event.name, color: event.color });
      } else {
        setToasts((queue) => [
          ...queue,
          { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, event },
        ]);
      }
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const initial = await gamificationService.getState();
      if (!mounted) return;
      setState(initial);
      setLoading(false);

      const { state: withDaily, events } = await gamificationService.registerDailyOpen();
      if (!mounted) return;
      setState(withDaily);
      handleEvents(events);
    })();
    return () => {
      mounted = false;
    };
  }, [handleEvents]);

  const grant = useCallback(
    async (action: GamificationActionId) => {
      const { state: next, events } = await gamificationService.grant(action);
      setState(next);
      handleEvents(events);
    },
    [handleEvents],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((queue) => queue.filter((t) => t.id !== id));
  }, []);

  return (
    <GamificationContext.Provider value={{ state, loading, grant }}>
      {children}
      <RewardToastHost toasts={toasts} onDismiss={dismissToast} />
      <LevelUpModal
        visible={Boolean(levelUp)}
        levelName={levelUp?.name ?? ''}
        color={levelUp?.color ?? Brand.colors.primary}
        onClose={() => setLevelUp(null)}
      />
    </GamificationContext.Provider>
  );
}

export function useGamification(): GamificationContextValue {
  const ctx = useContext(GamificationContext);
  if (!ctx) {
    throw new Error('useGamification debe usarse dentro de GamificationProvider');
  }
  return ctx;
}
