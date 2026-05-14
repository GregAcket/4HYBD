import { useMutation, useQueryClient } from '@tanstack/react-query'
import axiosInstance from '@/services/api/axiosInstance'
import type { CreateStoryPayload, Story } from '@/lib/types/story'

const useCreateStory = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: CreateStoryPayload) => {
      const res = await axiosInstance.post<Story>('/api/stories', payload)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stories'] })
    },
  })
}

export default useCreateStory
