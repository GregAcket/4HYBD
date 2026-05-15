import { useMutation, useQueryClient } from '@tanstack/react-query'
import axiosInstance from '@/services/api/axiosInstance'

const useMarkStoryViewed = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (storyId: string) => {
      await axiosInstance.post(`/api/stories/${storyId}/view`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stories'] })
    },
  })
}

export default useMarkStoryViewed
