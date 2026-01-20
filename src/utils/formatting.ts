import { formatUnits, parseUnits } from 'viem'

const MAX_WHOLE_DIGITS = 12
const PRICE_PRECISION = 18

const ADDRESS_TRUNCATE_START = 13
const ADDRESS_TRUNCATE_END = 13
const ADDRESS_TRUNCATE_THRESHOLD = ADDRESS_TRUNCATE_START + ADDRESS_TRUNCATE_END

/**
 * Formats a number with thousand separators (US locale)
 * @param value - The numeric value to format
 * @param maxDecimals - Maximum decimal places to display
 * @returns Formatted string with commas (e.g., "1,234.56")
 */
export const formatWithSeparators = (value: number, maxDecimals: number, minDecimals = 0) => {
  if (value === 0) return ''

  return value.toLocaleString('en-US', {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals,
  })
}

/**
 * Removes thousand separators from a formatted string
 * @param str - String with potential commas
 * @returns Clean string without commas
 */
export const removeFormatting = (str: string) => str.replace(/,/g, '')

/**
 * Validates that a string is a valid decimal number input
 * @param str - The input string to validate
 * @param maxDecimals - Maximum allowed decimal places
 * @returns True if valid input, false otherwise
 */
export const isValidDecimalInput = (str: string, maxDecimals: number) => {
  if (str === '' || str === '.') return true
  const validDecimalPattern = new RegExp(
    `^\\d{0,${MAX_WHOLE_DIGITS}}(?:\\.\\d{0,${maxDecimals}})?$`,
  )

  return validDecimalPattern.test(str)
}

/**
 * Converts a USD amount to token amount using the given price.
 * Uses BigInt arithmetic via Viem to avoid floating-point precision loss.
 * @param usdValue - The USD amount to convert
 * @param price - The token price in USD
 * @param decimals - The token's decimal precision
 * @returns Token amount as a string with full precision
 */
export const usdToToken = (usdValue: number, price: number, decimals: number) => {
  if (usdValue === 0) return '0'
  const usdScaled = parseUnits(usdValue.toFixed(PRICE_PRECISION), PRICE_PRECISION)
  const priceScaled = parseUnits(price.toFixed(PRICE_PRECISION), PRICE_PRECISION)
  const tokenScaled = (usdScaled * 10n ** BigInt(decimals)) / priceScaled

  return formatUnits(tokenScaled, decimals)
}

/**
 * Formats a blockchain address for display.
 * Short addresses (≤26 chars) are shown in full.
 * Long addresses show first 13 + "...." + last 13 characters.
 * @param address - The full blockchain address
 * @returns Formatted address string
 */
export const formatAddress = (address: string) => {
  if (address.length <= ADDRESS_TRUNCATE_THRESHOLD) return address
  return `${address.slice(0, ADDRESS_TRUNCATE_START)}....${address.slice(-ADDRESS_TRUNCATE_END)}`
}
