export const SUPPORTED_CURRENCIES = ['INR', 'USD', 'EUR', 'GBP'] as const
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number]
export const DEFAULT_CURRENCY: SupportedCurrency = 'INR'
export const MAX_AMOUNT = 1000000000

export function isSupportedCurrency(value: unknown): value is SupportedCurrency {
  return typeof value === 'string' && (SUPPORTED_CURRENCIES as readonly string[]).includes(value)
}

export function parseAmount(value: unknown): number | null {
  const amount = typeof value === 'string' && value.trim() !== '' ? Number(value) : value
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return null
  if (amount <= 0 || amount > MAX_AMOUNT) return null
  const minor = Math.round(amount * 100)
  if (Math.abs(amount * 100 - minor) > 1e-6) return null
  return minor / 100
}

export function isValidAmount(value: unknown): boolean {
  return parseAmount(value) !== null
}
