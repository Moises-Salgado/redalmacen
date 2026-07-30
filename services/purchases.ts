import { DEMO_PURCHASES } from '@/constants/demo';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { mapGroupPurchase, mapReservation } from '@/lib/mappers';
import type { GroupPurchase, GroupPurchaseReservation } from '@/types';

let demoState: GroupPurchase[] = DEMO_PURCHASES.map((p) => ({ ...p }));

export const purchasesService = {
  async listOpenByComuna(comuna: string): Promise<GroupPurchase[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('group_purchases')
        .select('*')
        .eq('comuna', comuna)
        .in('status', ['open', 'locked'])
        .order('closes_at', { ascending: true });

      if (!error && data && data.length > 0) {
        return data.map(mapGroupPurchase);
      }
    }

    return demoState.filter(
      (p) =>
        p.comuna.toLowerCase() === comuna.toLowerCase() &&
        (p.status === 'open' || p.status === 'locked'),
    );
  },

  async reserve(
    purchaseId: string,
    units: number,
    notes?: string,
  ): Promise<{
    ok: boolean;
    message: string;
    reservation?: GroupPurchaseReservation;
    purchase?: GroupPurchase;
  }> {
    if (isSupabaseConfigured && supabase) {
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
    }

    // Modo demo: actualiza progreso local
    const idx = demoState.findIndex((p) => p.id === purchaseId);
    if (idx < 0) return { ok: false, message: 'Oferta no encontrada' };

    const current = demoState[idx];
    if (current.status !== 'open') {
      return { ok: false, message: 'Esta Compra Junta ya no acepta reservas' };
    }
    if (units < current.minUnitsPerReserve) {
      return {
        ok: false,
        message: `Mínimo ${current.minUnitsPerReserve} ${current.unitLabel}`,
      };
    }
    if (
      current.maxUnitsPerReserve != null &&
      units > current.maxUnitsPerReserve
    ) {
      return {
        ok: false,
        message: `Máximo ${current.maxUnitsPerReserve} ${current.unitLabel}`,
      };
    }
    if (current.committedUnits + units > current.targetUnits) {
      return {
        ok: false,
        message: `Solo quedan ${current.targetUnits - current.committedUnits} ${current.unitLabel}`,
      };
    }

    const committedUnits = current.committedUnits + units;
    const updated: GroupPurchase = {
      ...current,
      committedUnits,
      status: committedUnits >= current.targetUnits ? 'locked' : 'open',
      updatedAt: new Date().toISOString(),
    };
    demoState = [
      ...demoState.slice(0, idx),
      updated,
      ...demoState.slice(idx + 1),
    ];

    return {
      ok: true,
      message: 'Reserva confirmada (demo)',
      purchase: updated,
      reservation: {
        id: `demo-res-${Date.now()}`,
        groupPurchaseId: purchaseId,
        merchantId: 'demo-merchant-1',
        units,
        notes: notes ?? null,
        createdAt: new Date().toISOString(),
      },
    };
  },

  /** Solo tests / reset demo */
  resetDemo() {
    demoState = DEMO_PURCHASES.map((p) => ({ ...p }));
  },
};
