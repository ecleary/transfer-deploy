import { useQuery } from '@tanstack/react-query'
import type { CoinGeckoId } from '@/api'
import { fetchPrice } from '@/api'

export const usePrice = (coinGeckoId?: CoinGeckoId) =>
  useQuery({
    queryKey: ['price', coinGeckoId],
    queryFn: () => {
      if (!coinGeckoId) throw new Error('coinGeckoId is required')
      return fetchPrice(coinGeckoId)
    },
    enabled: !!coinGeckoId,
  })
