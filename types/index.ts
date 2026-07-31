/**
 * Tipos de dominio RedAlmacén — alineados 1:1 con schema.sql (Fase 2).
 */

export type MerchantCategory =
  | 'almacen'
  | 'minimarket'
  | 'botilleria'
  | 'carniceria'
  | 'otro';

export type VerificationStatus = 'pending' | 'verified' | 'rejected';

export type AlertType =
  | 'delito_en_curso'
  | 'intento_estafa'
  | 'billete_falso'
  | 'sospechoso'
  | 'sos';

export type AlertRadiusKm = 1 | 3 | 5;

export type GroupPurchaseStatus = 'open' | 'locked' | 'fulfilled' | 'cancelled';

export type MarketplaceKind = 'machinery' | 'stock_liquidation' | 'service';

export type MarketplaceStatus = 'active' | 'reserved' | 'sold' | 'archived';

export interface Profile {
  id: string;
  fullName: string | null;
  phone: string | null;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Merchant {
  id: string;
  userId: string;
  businessName: string;
  category: MerchantCategory;
  description: string | null;
  region: string;
  comuna: string;
  addressLine: string | null;
  latitude: number;
  longitude: number;
  erutNumber: string | null;
  commercialPatent: string | null;
  verificationStatus: VerificationStatus;
  verifiedAt: string | null;
  logoUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Alert {
  id: string;
  merchantId: string;
  type: AlertType;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  evidencePath: string | null;
  radiusKm: AlertRadiusKm;
  isActive: boolean;
  expiresAt: string;
  createdAt: string;
}

export interface GroupPurchase {
  id: string;
  createdBy: string;
  title: string;
  description: string | null;
  supplierName: string;
  productName: string;
  region: string;
  comuna: string;
  unitLabel: string;
  targetUnits: number;
  committedUnits: number;
  minUnitsPerReserve: number;
  maxUnitsPerReserve: number | null;
  wholesalePriceClp: number;
  retailPriceClp: number;
  imageUrl: string | null;
  status: GroupPurchaseStatus;
  closesAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface GroupPurchaseReservation {
  id: string;
  groupPurchaseId: string;
  merchantId: string;
  units: number;
  notes: string | null;
  createdAt: string;
}

export interface MarketplaceItem {
  id: string;
  sellerId: string;
  kind: MarketplaceKind;
  title: string;
  description: string;
  priceClp: number;
  region: string;
  comuna: string;
  latitude: number | null;
  longitude: number | null;
  imagePaths: string[];
  status: MarketplaceStatus;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  reviewerId: string;
  targetMerchantId: string | null;
  targetProviderName: string | null;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  serviceCategory: string | null;
  createdAt: string;
}

/**
 * Gamificación y comunidad — capa cliente (aún sin tabla dedicada en
 * schema.sql). Pensada para persistirse local/AsyncStorage primero y
 * migrar a Supabase cuando el modelo social se consolide.
 */
export type GamificationActionId =
  | 'emit_alert'
  | 'join_compra'
  | 'publish_item'
  | 'get_verified'
  | 'write_review'
  | 'receive_5_star'
  | 'react_post'
  | 'create_post'
  | 'comment_post'
  | 'follow_merchant'
  | 'daily_open';

export interface GamificationStats {
  alertsEmitted: number;
  comprasJoined: number;
  itemsPublished: number;
  reviewsWritten: number;
  fiveStarReceived: number;
  communityActions: number;
  verified: boolean;
}

export interface GamificationHistoryEntry {
  id: string;
  action: GamificationActionId;
  points: number;
  at: string;
}

export interface GamificationStreak {
  count: number;
  lastActiveDate: string | null;
}

export interface GamificationState {
  points: number;
  history: GamificationHistoryEntry[];
  unlockedBadgeIds: string[];
  stats: GamificationStats;
  streak: GamificationStreak;
}

export type CommunityPostKind =
  | 'alert_win'
  | 'compra_milestone'
  | 'marketplace'
  | 'achievement'
  | 'review'
  | 'post';

export interface CommunityReaction {
  emoji: string;
  count: number;
  reactedByMe: boolean;
}

export interface CommunityComment {
  id: string;
  authorName: string;
  authorAvatarColor: string;
  body: string;
  createdAt: string;
}

export interface CommunityMedia {
  uri: string;
  type: 'image' | 'video';
}

export interface CommunityPost {
  id: string;
  kind: CommunityPostKind;
  authorName: string;
  authorComuna: string;
  authorAvatarColor: string;
  /** Si el post está atado a un comercio, permite abrir su perfil y calificarlo. */
  merchantId?: string;
  /** Para posts kind='alert_win': mismo tipo de alerta que en la pestaña Alertas, así el ícono coincide. */
  alertType?: AlertType;
  /** Para posts kind='marketplace': mismo tipo de aviso que en Mercado, así el ícono coincide. */
  marketplaceKind?: MarketplaceKind;
  title: string;
  body: string;
  media?: CommunityMedia;
  createdAt: string;
  reactions: CommunityReaction[];
  comments: CommunityComment[];
  isMine?: boolean;
}

export interface LeaderboardEntry {
  merchantId: string;
  businessName: string;
  comuna: string;
  points: number;
  levelName: string;
  isMe?: boolean;
}

/** Progreso visual Compra Junta (0–1). */
export function groupPurchaseProgress(purchase: GroupPurchase): number {
  if (purchase.targetUnits <= 0) return 0;
  return Math.min(1, purchase.committedUnits / purchase.targetUnits);
}

export function groupPurchaseUnitsLeft(purchase: GroupPurchase): number {
  return Math.max(0, purchase.targetUnits - purchase.committedUnits);
}

/** Etiquetas en español para UI amigable. */
export const ALERT_TYPE_LABELS: Record<AlertType, string> = {
  delito_en_curso: 'Delito en curso',
  intento_estafa: 'Intento de estafa',
  billete_falso: 'Billete falso',
  sospechoso: 'Sospechoso en la zona',
  sos: 'SOS — ayuda urgente',
};

export const MERCHANT_CATEGORY_LABELS: Record<MerchantCategory, string> = {
  almacen: 'Almacén',
  minimarket: 'Minimarket',
  botilleria: 'Botillería',
  carniceria: 'Carnicería',
  otro: 'Otro comercio',
};

export const MARKETPLACE_KIND_LABELS: Record<MarketplaceKind, string> = {
  machinery: 'Maquinaria',
  stock_liquidation: 'Liquidación',
  service: 'Servicios',
};

export const MARKETPLACE_KINDS: MarketplaceKind[] = [
  'machinery',
  'stock_liquidation',
  'service',
];
