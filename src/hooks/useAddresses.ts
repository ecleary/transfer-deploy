import { useQuery } from '@tanstack/react-query'
import { fetchAddressesForVault } from '@/api'

export const useAddresses = (networkId: string | undefined, vaultId: string | undefined) =>
  useQuery({
    queryKey: ['addresses', networkId, vaultId],
    queryFn: () => {
      if (!networkId || !vaultId) {
        throw new Error('networkId and vaultId are required')
      }
      return fetchAddressesForVault(networkId, vaultId)
    },
    enabled: !!networkId && !!vaultId,
  })
