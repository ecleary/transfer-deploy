import { useQuery } from '@tanstack/react-query'
import { fetchFee } from '@/api'

export const useFee = (assetId?: string) =>
  useQuery({
    queryKey: ['fee', assetId],
    queryFn: () => {
      if (!assetId) throw new Error('assetId is required')
      return fetchFee(assetId)
    },
    enabled: !!assetId,
  })
