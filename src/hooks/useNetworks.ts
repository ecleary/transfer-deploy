import { useQuery } from '@tanstack/react-query'
import { fetchNetworks } from '@/api'

export const useNetworks = () =>
  useQuery({
    queryKey: ['networks'],
    queryFn: fetchNetworks,
  })
