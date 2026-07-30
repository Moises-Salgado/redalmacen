import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { mapAlert } from '@/lib/mappers';
import type { Alert, AlertRadiusKm } from '@/types';

/**
 * Feed de alertas hiperlocal vía RPC PostGIS `get_nearby_alerts`.
 */
export const alertsService = {
  async listNearby(params: {
    latitude: number;
    longitude: number;
    radiusKm: AlertRadiusKm;
    limit?: number;
  }): Promise<Alert[]> {
    if (!isSupabaseConfigured || !supabase) return [];

    const { data, error } = await supabase.rpc('get_nearby_alerts', {
      p_lat: params.latitude,
      p_lng: params.longitude,
      p_radius_km: params.radiusKm,
      p_limit: params.limit ?? 50,
    });

    if (error) {
      console.warn('[alertsService.listNearby]', error.message);
      return [];
    }

    return (data ?? []).map(mapAlert);
  },

  async create(payload: {
    merchantId: string;
    type: Alert['type'];
    title: string;
    description: string;
    latitude: number;
    longitude: number;
    radiusKm: AlertRadiusKm;
    evidencePath?: string | null;
  }): Promise<Alert | null> {
    if (!isSupabaseConfigured || !supabase) return null;

    const { data, error } = await supabase
      .from('alerts')
      .insert({
        merchant_id: payload.merchantId,
        type: payload.type,
        title: payload.title,
        description: payload.description,
        latitude: payload.latitude,
        longitude: payload.longitude,
        radius_km: payload.radiusKm,
        evidence_path: payload.evidencePath ?? null,
      })
      .select()
      .single();

    if (error) {
      console.warn('[alertsService.create]', error.message);
      return null;
    }

    return mapAlert(data);
  },

  /**
   * Suscripción Realtime: nuevas alertas en la red.
   * El filtro por radio se aplica en cliente con Haversine / lista RPC.
   */
  subscribeToInserts(onInsert: (alert: Alert) => void) {
    if (!isSupabaseConfigured || !supabase) {
      return () => undefined;
    }

    const client = supabase;

    const channel = client
      .channel('alerts-inserts')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'alerts' },
        (payload) => {
          onInsert(mapAlert(payload.new as Parameters<typeof mapAlert>[0]));
        },
      )
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  },
};
