/**
 * RedAlmacén — motor de gamificación (Pilar E: Comunidad y entretención).
 * Puntos, niveles e insignias que premian participación real en la red.
 */
import type {
  GamificationActionId,
  GamificationStats,
  GamificationStreak,
} from '@/types';

export const ACTION_POINTS: Record<GamificationActionId, number> = {
  emit_alert: 15,
  join_compra: 20,
  publish_item: 15,
  get_verified: 60,
  write_review: 10,
  receive_5_star: 25,
  react_post: 2,
  create_post: 8,
  comment_post: 4,
  follow_merchant: 3,
  daily_open: 5,
};

export const ACTION_LABELS: Record<GamificationActionId, string> = {
  emit_alert: 'Alertaste a la red',
  join_compra: 'Te uniste a una Compra Junta',
  publish_item: 'Publicaste un aviso',
  get_verified: 'Verificaste tu comercio',
  write_review: 'Calificaste a un comercio',
  receive_5_star: 'Recibiste 5 estrellas',
  react_post: 'Reaccionaste en Comunidad',
  create_post: 'Publicaste en Comunidad',
  comment_post: 'Comentaste en Comunidad',
  follow_merchant: 'Empezaste a seguir un comercio',
  daily_open: 'Volviste hoy a RedAlmacén',
};

export interface LevelDef {
  id: string;
  name: string;
  minPoints: number;
  color: string;
}

export const LEVELS: LevelDef[] = [
  { id: 'novato', name: 'Novato del Barrio', minPoints: 0, color: '#5C6F6B' },
  { id: 'activo', name: 'Vecino Activo', minPoints: 50, color: '#0F6B63' },
  { id: 'guardian', name: 'Guardián de Confianza', minPoints: 150, color: '#1A8A80' },
  { id: 'referente', name: 'Referente del Barrio', minPoints: 400, color: '#D97706' },
  { id: 'leyenda', name: 'Leyenda del Barrio', minPoints: 900, color: '#C81E1E' },
];

export function levelForPoints(points: number): LevelDef {
  let current = LEVELS[0];
  for (const level of LEVELS) {
    if (points >= level.minPoints) current = level;
  }
  return current;
}

export function nextLevelFor(points: number): LevelDef | null {
  return LEVELS.find((level) => level.minPoints > points) ?? null;
}

export function levelProgress(points: number): {
  current: LevelDef;
  next: LevelDef | null;
  progress: number;
} {
  const current = levelForPoints(points);
  const next = nextLevelFor(points);
  if (!next) return { current, next, progress: 1 };
  const span = next.minPoints - current.minPoints;
  const progress = span <= 0 ? 1 : (points - current.minPoints) / span;
  return { current, next, progress: Math.min(1, Math.max(0, progress)) };
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
}

export const BADGES: BadgeDef[] = [
  {
    id: 'primera_alerta',
    name: 'Vecino Alerta',
    description: 'Emitiste tu primera alerta a la red',
  },
  {
    id: 'primera_compra',
    name: 'Comprador Junto',
    description: 'Te uniste a tu primera Compra Junta',
  },
  {
    id: 'primer_aviso',
    name: 'Emprendedor Digital',
    description: 'Publicaste tu primer aviso en el Marketplace',
  },
  {
    id: 'verificado',
    name: 'Comercio Verificado',
    description: 'Confirmaste tu comercio con e-RUT y patente',
  },
  {
    id: 'cinco_estrellas',
    name: 'Estrella del Barrio',
    description: 'Alguien te calificó con 5 estrellas',
  },
  {
    id: 'racha_7',
    name: 'Racha de Fuego',
    description: '7 días activos seguidos en RedAlmacén',
  },
  {
    id: 'comunidad_activa',
    name: 'Alma de la Comunidad',
    description: 'Participaste 10 veces en el feed de Comunidad',
  },
  {
    id: 'explorador',
    name: 'Explorador RedAlmacén',
    description: 'Completaste tus primeros pasos: alerta, Compra Junta, aviso y verificación',
  },
];

export function computeUnlockedBadgeIds(
  stats: GamificationStats,
  streak: GamificationStreak,
): string[] {
  const unlocked: string[] = [];
  if (stats.alertsEmitted >= 1) unlocked.push('primera_alerta');
  if (stats.comprasJoined >= 1) unlocked.push('primera_compra');
  if (stats.itemsPublished >= 1) unlocked.push('primer_aviso');
  if (stats.verified) unlocked.push('verificado');
  if (stats.fiveStarReceived >= 1) unlocked.push('cinco_estrellas');
  if (streak.count >= 7) unlocked.push('racha_7');
  if (stats.communityActions >= 10) unlocked.push('comunidad_activa');
  if (
    stats.alertsEmitted >= 1 &&
    stats.comprasJoined >= 1 &&
    stats.itemsPublished >= 1 &&
    stats.verified
  ) {
    unlocked.push('explorador');
  }
  return unlocked;
}
