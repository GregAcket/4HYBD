import { useQuery } from '@tanstack/react-query'
import axiosInstance from '@/services/api/axiosInstance'
import ApiService from '@/services/api/ApiService'
import type { Story } from '@/lib/types/story'

const useMyStories = () => {
  const userId = ApiService.getUserId()
  return useQuery({
    queryKey: ['stories', 'user', userId],
    queryFn: async () => {
      const res = await axiosInstance.get<{ count: number; stories: Story[] }>(
        `/api/stories/users/${userId}`,
      )
      return res.data.stories
    },
    staleTime: 5 * 60_000,// 5 minutes
    enabled: !!userId,
  })
}

export default useMyStories
