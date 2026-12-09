export const money = (n: number, decimals = 2) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
export function percent(n: number, decimals = 2) {
  const rounded = n.toFixed(decimals);
  if (n !== 0 && Number(rounded) === 0) {
    const threshold = (10 ** -decimals).toFixed(decimals);
    return n > 0 ? `<${threshold}%` : `>-${threshold}%`;
  }
  return `${Number(rounded) === 0 ? (0).toFixed(decimals) : rounded}%`;
}
export function pp(n: number) {
  if (n !== 0 && Number(n.toFixed(2)) === 0) return `${n > 0 ? '+' : '−'}<0.01 pp`;
  return `${n > 0 ? '+' : ''}${n === 0 ? '0.00' : n.toFixed(2)} pp`;
}
export const dateTime = (input: string | null) =>
  input
    ? new Date(input).toLocaleString('en-GB', {
        timeZone: 'UTC',
        dateStyle: 'medium',
        timeStyle: 'short',
      }) + ' UTC'
    : 'No current retrieval';
