import { useQuery } from '@tanstack/react-query'
import axiosInstance from '@/services/api/axiosInstance'
import type { UserProfile } from '@/lib/types/user'

interface RawUserDto {
  uid: string
  email: string
  pseudo: string
  avatarUrl?: string | null
  bio?: string | null
  location?: string | null
}

const useAllUsers = () => {
  return useQuery<UserProfile[]>({
    queryKey: ['users', 'all'],
    queryFn: async () => {
      const res = await axiosInstance.get<RawUserDto[]>('/api/users')
      return res.data.map((u) => ({
        uid: u.uid,
        email: u.email,
        pseudo: u.pseudo,
        avatarUrl: u.avatarUrl ?? undefined,
        bio: u.bio ?? undefined,
        location: u.location ?? undefined,
      }))
    },
    staleTime: 60 * 1000,
  })
}

export default useAllUsers
