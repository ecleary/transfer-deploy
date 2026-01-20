import type { CoinGeckoId } from './assets'
import { simulateApiRequest } from './utils'

/**
 * Mock USD prices keyed by CoinGecko ID
 * In production, this would fetch from CoinGecko or similar price API
 */
const MOCK_PRICES: Record<CoinGeckoId, number> = {
  'avalanche-2': 13.0,
  ethereum: 3311.0,
  bitcoin: 95278.0,
  'usd-coin': 1.0,
}

/**
 * Fetches the USD price for a given asset by CoinGecko ID
 */
export const fetchPrice = async (coinGeckoId: CoinGeckoId): Promise<number> => {
  const price = MOCK_PRICES[coinGeckoId]

  if (price === undefined) {
    throw new Error(`No price data for asset: ${coinGeckoId}`)
  }

  return simulateApiRequest(price, {
    successRate: 0.98,
    minDelay: 100,
    maxDelay: 300,
  })
}
