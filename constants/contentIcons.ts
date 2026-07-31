import {
  AlertTriangle,
  Banknote,
  PackageOpen,
  ShieldAlert,
  Siren,
  Snowflake,
  UserRoundSearch,
  Wrench,
} from 'lucide-react-native';

import { Brand } from '@/constants/theme';
import type { AlertType, MarketplaceKind } from '@/types';

/**
 * Fuente única del "lenguaje de iconos" de RedAlmacén.
 *
 * Antes cada pantalla (Alertas, Mercado, Comunidad) definía su propio mapa de
 * ícono+color para el mismo concepto, así que el mismo tipo de alerta o de
 * aviso podía verse distinto en cada lugar. Aquí se define una sola vez por
 * significado y se reusa en todas las tarjetas, para que — como en
 * Facebook/Instagram — cada tipo de contenido tenga siempre el mismo ícono,
 * sin importar en qué pestaña aparezca.
 */
export const ALERT_TYPE_META: Record<
  AlertType,
  { color: string; Icon: typeof Siren }
> = {
  delito_en_curso: { color: Brand.colors.sos, Icon: Siren },
  intento_estafa: { color: '#D97706', Icon: ShieldAlert },
  billete_falso: { color: '#B45309', Icon: Banknote },
  sospechoso: { color: Brand.colors.primary, Icon: UserRoundSearch },
  sos: { color: Brand.colors.sos, Icon: AlertTriangle },
};

export const MARKETPLACE_KIND_META: Record<
  MarketplaceKind,
  { color: string; Icon: typeof Wrench }
> = {
  machinery: { color: Brand.colors.primary, Icon: Snowflake },
  stock_liquidation: { color: Brand.colors.accent, Icon: PackageOpen },
  service: { color: '#1D4E89', Icon: Wrench },
};
