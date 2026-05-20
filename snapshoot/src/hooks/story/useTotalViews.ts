import { useQuery } from '@tanstack/react-query'
import axiosInstance from '@/services/api/axiosInstance'
import ApiService from '@/services/api/ApiService'

type UserViews = { user_id: string; total_views: number }

const useTotalViews = () => {
  const userId = ApiService.getUserId()

  return useQuery({
    queryKey: ['stories', 'views', userId],
    queryFn: async () => {
      const res = await axiosInstance.get<UserViews>(
        `/api/stories/users/${userId}/views`,
      )
      return res.data.total_views
    },
    enabled: !!userId,
    refetchInterval: 10000, // 10 secondes
    staleTime: 10000,// 10 secondes
  })
}

export default useTotalViews
