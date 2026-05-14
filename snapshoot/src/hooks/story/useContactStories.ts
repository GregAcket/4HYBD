import { useInfiniteQuery } from '@tanstack/react-query'
import axiosInstance from '@/services/api/axiosInstance'
import type { ContactFeedPage } from '@/lib/types/story'

const PAGE_SIZE = 20

const useContactStories = () => {
  return useInfiniteQuery({
    queryKey: ['stories', 'contacts'],
    queryFn: async ({ pageParam }) => {
      const res = await axiosInstance.get<ContactFeedPage>('/api/stories/feed/contacts', {
        params: { skip: pageParam, limit: PAGE_SIZE },
      })
      return res.data
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.next_skip ?? undefined,
  })
}

export default useContactStories
