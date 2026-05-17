import { useInfiniteQuery } from '@tanstack/react-query'
import axiosInstance from '@/services/api/axiosInstance'
import type { FeedPage } from '@/lib/types/story'

const PAGE_SIZE = 10

const useRecentStories = () => {
  return useInfiniteQuery({
    queryKey: ['stories', 'recent'],
    queryFn: async ({ pageParam }) => {
      const res = await axiosInstance.get<FeedPage>('/api/stories/feed', {
        params: { skip: pageParam, limit: PAGE_SIZE },
      })
      return res.data
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.next_skip ?? undefined,
    staleTime: 1000 * 60, // 1 minute
  })
}

export default useRecentStories
