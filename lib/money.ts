/**
 * Formato CLP amigable para comerciantes (sin decimales).
 */
export function formatClp(amount: number): string {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatClpCompact(amount: number): string {
  return `$${Math.round(amount).toLocaleString('es-CL')}`;
}

export function savingsPerUnit(retail: number, wholesale: number): number {
  return Math.max(0, retail - wholesale);
}

export function closesInLabel(closesAt: string, now = Date.now()): string {
  const ms = new Date(closesAt).getTime() - now;
  if (ms <= 0) return 'Cerrada';
  const hours = Math.floor(ms / 3600000);
  if (hours < 1) return 'Cierra en minutos';
  if (hours < 24) return `Cierra en ${hours} h`;
  const days = Math.floor(hours / 24);
  return `Cierra en ${days} d`;
}
