import { useQuery } from '@tanstack/react-query'
import axiosInstance from '@/services/api/axiosInstance'
import ApiService from '@/services/api/ApiService'
import type { UserProfile } from '@/lib/types/user'

const useCurrentUser = () => {
  const uid = ApiService.getUserId()

  return useQuery<UserProfile>({
    queryKey: ['users', uid],
    queryFn: async () => {
      const res = await axiosInstance.get<UserProfile>(`/api/users/${uid}`)
      return res.data
    },
    enabled: !!uid,
    staleTime: 10 * 60 * 1000,
  })
}

export default useCurrentUser
