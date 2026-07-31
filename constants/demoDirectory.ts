import type { MerchantCategory } from '@/types';

/**
 * Directorio único de comercios demo — evita que Comunidad, Marketplace y
 * el Ranking muestren nombres/colores distintos para el mismo comercio.
 */
export interface DemoMerchantProfile {
  id: string;
  businessName: string;
  category: MerchantCategory;
  comuna: string;
  addressLine: string;
  latitude: number;
  longitude: number;
  avatarColor: string;
  points: number;
  verified: boolean;
  followers: number;
  stats: {
    alertsEmitted: number;
    comprasJoined: number;
    itemsPublished: number;
    communityActions: number;
  };
}

export const DEMO_DIRECTORY: DemoMerchantProfile[] = [
  {
    id: 'demo-merchant-2',
    businessName: 'Minimarket Don Pedro',
    category: 'minimarket',
    comuna: 'Maipú',
    addressLine: 'Av. 5 de Abril 890',
    latitude: -33.513,
    longitude: -70.752,
    avatarColor: '#D97706',
    points: 860,
    verified: true,
    followers: 34,
    stats: { alertsEmitted: 12, comprasJoined: 9, itemsPublished: 4, communityActions: 14 },
  },
  {
    id: 'demo-merchant-3',
    businessName: 'Botillería La Esquina',
    category: 'botilleria',
    comuna: 'Maipú',
    addressLine: 'Camino Rinconada 245',
    latitude: -33.508,
    longitude: -70.762,
    avatarColor: '#C81E1E',
    points: 540,
    verified: true,
    followers: 21,
    stats: { alertsEmitted: 7, comprasJoined: 5, itemsPublished: 2, communityActions: 8 },
  },
  {
    id: 'demo-merchant-4',
    businessName: 'Carnicería Los Andes',
    category: 'carniceria',
    comuna: 'Cerrillos',
    addressLine: 'Av. Departamental 3120',
    latitude: -33.497,
    longitude: -70.741,
    avatarColor: '#1D4E89',
    points: 410,
    verified: false,
    followers: 15,
    stats: { alertsEmitted: 4, comprasJoined: 6, itemsPublished: 3, communityActions: 5 },
  },
  {
    id: 'demo-merchant-5',
    businessName: 'Almacén Santa Rosa',
    category: 'almacen',
    comuna: 'Maipú',
    addressLine: 'Santa Rosa 4780',
    latitude: -33.515,
    longitude: -70.749,
    avatarColor: '#0F6B63',
    points: 260,
    verified: true,
    followers: 9,
    stats: { alertsEmitted: 5, comprasJoined: 3, itemsPublished: 1, communityActions: 3 },
  },
  {
    id: 'demo-merchant-6',
    businessName: 'Snacks El Vecino',
    category: 'otro',
    comuna: 'Maipú',
    addressLine: 'Los Pajaritos 780',
    latitude: -33.505,
    longitude: -70.765,
    avatarColor: '#5C6F6B',
    points: 120,
    verified: false,
    followers: 3,
    stats: { alertsEmitted: 1, comprasJoined: 1, itemsPublished: 2, communityActions: 1 },
  },
];

export function findDemoMerchant(id: string): DemoMerchantProfile | undefined {
  return DEMO_DIRECTORY.find((m) => m.id === id);
}
