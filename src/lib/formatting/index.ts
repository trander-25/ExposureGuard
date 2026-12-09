export const money = (n: number, decimals = 2) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
export const percent = (n: number) => `${n.toFixed(2)}%`;
export const pp = (n: number) => `${n > 0 ? '+' : ''}${n.toFixed(2)} pp`;
export const dateTime = (input: string | null) =>
  input
    ? new Date(input).toLocaleString('en-GB', {
        timeZone: 'UTC',
        dateStyle: 'medium',
        timeStyle: 'short',
      }) + ' UTC'
    : 'No current retrieval';
