import type { Alert } from '@/types';

/**
 * Feed de alertas hiperlocal.
 * En Fase 2+ usará Realtime de Supabase + geofencing.
 */
export const alertsService = {
  async listNearby(_params: {
    latitude: number;
    longitude: number;
    radiusKm: 1 | 3 | 5;
  }): Promise<Alert[]> {
    return [];
  },

  async create(_payload: Omit<Alert, 'id' | 'createdAt'>): Promise<Alert | null> {
    return null;
  },
};
