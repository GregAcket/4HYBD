import { useQuery } from '@tanstack/react-query'
import axiosInstance from '@/services/api/axiosInstance'
import type { Story } from '@/lib/types/story'

interface StoryList {
  count: number
  stories: Story[]
}

interface Params {
  lat: number | null | undefined
  lng: number | null | undefined
  radiusKm?: number
  search?: string | null
  enabled?: boolean
}

const useNearbyStories = ({ lat, lng, radiusKm = 30, search = null, enabled = true }: Params) => {
  return useQuery({
    queryKey: ['stories', 'nearby', search, lat, lng, radiusKm],
    enabled: enabled && lat != null && lng != null,
    queryFn: async () => {
      const res = await axiosInstance.get<StoryList>('/api/stories/nearby', {
        params: { lat, lng, radius_km: radiusKm },
      })
      return res.data
    },
    staleTime: 1000 * 60, // 1 minute
  })
  
}

export default useNearbyStories
