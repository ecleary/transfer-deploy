import { useQuery } from '@tanstack/react-query'
import { fetchBalancesForVault } from '@/api'

export const useBalances = (assetId: string | undefined, vaultId: string | undefined) =>
  useQuery({
    queryKey: ['balances', assetId, vaultId],
    queryFn: () => {
      if (!assetId || !vaultId) {
        throw new Error('assetId and vaultId are required')
      }
      return fetchBalancesForVault(assetId, vaultId)
    },
    enabled: !!assetId && !!vaultId,
  })
