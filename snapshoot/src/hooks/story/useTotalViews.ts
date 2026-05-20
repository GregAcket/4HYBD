import { useQuery, useQueryClient } from '@tanstack/react-query'
import axiosInstance from '@/services/api/axiosInstance'
import ApiService from '@/services/api/ApiService'
import type { Story } from '@/lib/types/story'

type UserViews = { user_id: string; total_views: number }

const useTotalViews = () => {
  const userId = ApiService.getUserId()
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: ['stories', 'views', userId],
    queryFn: async () => {
      const res = await axiosInstance.get<UserViews>(
        `/api/stories/users/${userId}/views`,
      )
      const totalViews = res.data.total_views

      // Si le total renvoyé par le serveur diffère de la somme des vues
      // des stories en cache, les compteurs par-story sont périmés :
      // on invalide myStories pour les rafraîchir.
      const cachedStories = queryClient.getQueryData<Story[]>([
        'stories',
        'user',
        userId,
      ])
      if (cachedStories) {
        const cachedTotal = cachedStories.reduce(
          (sum, s) => sum + s.view_count,
          0,
        )
        if (cachedTotal !== totalViews) {
          void queryClient.invalidateQueries({
            queryKey: ['stories', 'user', userId],
          })
        }
      }

      return totalViews
    },
    enabled: !!userId,
    refetchInterval: 30000, // 30 secondes
    staleTime: 30000, // 30 secondes
  })
}

export default useTotalViews
