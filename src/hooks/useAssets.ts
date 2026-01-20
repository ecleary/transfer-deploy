import { useQuery } from '@tanstack/react-query'
import { fetchAssets } from '@/api'

export const useAssets = () =>
  useQuery({
    queryKey: ['assets'],
    queryFn: fetchAssets,
  })
