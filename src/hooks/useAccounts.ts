import { useQuery } from '@tanstack/react-query'
import { fetchAccounts } from '@/api'

export const useAccounts = () =>
  useQuery({
    queryKey: ['accounts'],
    queryFn: fetchAccounts,
  })
