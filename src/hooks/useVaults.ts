import { useQuery } from '@tanstack/react-query'
import { fetchVaults } from '@/api'

export const useVaults = () =>
  useQuery({
    queryKey: ['vaults'],
    queryFn: fetchVaults,
  })
