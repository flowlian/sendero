/**
 * Number formatting for sendero figures. Always groups thousands, so Spanish
 * shows "1.400" like the existing card copy (Intl skips grouping for 4-digit
 * numbers in `es` by default).
 */
export function formatNumber(value: number, locale: string, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits,
    // 'always' is valid at runtime (ES2023); older TS lib typings only know booleans
    useGrouping: 'always' as unknown as boolean,
  }).format(value);
}

/** Distance with up to one decimal (22.2 km / 22,2 km) */
export function formatKm(value: number, locale: string): string {
  return formatNumber(value, locale, 1);
}
