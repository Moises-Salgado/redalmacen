import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { mapGroupPurchase, mapReservation } from '@/lib/mappers';
import type { GroupPurchase, GroupPurchaseReservation } from '@/types';

export const purchasesService = {
  async listOpenByComuna(comuna: string): Promise<GroupPurchase[]> {
    if (!isSupabaseConfigured || !supabase) return [];

    const { data, error } = await supabase
      .from('group_purchases')
      .select('*')
      .eq('comuna', comuna)
      .in('status', ['open', 'locked'])
      .order('closes_at', { ascending: true });

    if (error) {
      console.warn('[purchasesService.listOpenByComuna]', error.message);
      return [];
    }

    return (data ?? []).map(mapGroupPurchase);
  },

  async reserve(
    purchaseId: string,
    units: number,
    notes?: string,
  ): Promise<{ ok: boolean; message: string; reservation?: GroupPurchaseReservation }> {
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, message: 'Supabase aún no configurado.' };
    }

    const { data, error } = await supabase.rpc('reserve_group_purchase', {
      p_purchase_id: purchaseId,
      p_units: units,
      p_notes: notes ?? null,
    });

    if (error) {
      return { ok: false, message: error.message };
    }

    return {
      ok: true,
      message: 'Reserva confirmada',
      reservation: mapReservation(data),
    };
  },
};
