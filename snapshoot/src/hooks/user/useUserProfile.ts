import { useQuery } from '@tanstack/react-query'
import UserService from '@/services/user/userService'
import type { UserProfile } from '@/lib/types/user'

const useUserProfile = (userId: string | null | undefined) =>
  useQuery<UserProfile>({
    queryKey: ['users', userId],
    queryFn: () => UserService.getProfile(userId!),
    enabled: !!userId,
    staleTime: 10 * 60 * 1000,
  })

export default useUserProfile
