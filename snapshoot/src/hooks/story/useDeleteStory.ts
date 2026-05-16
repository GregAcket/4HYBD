import { useMutation, useQueryClient } from '@tanstack/react-query'
import axiosInstance from '@/services/api/axiosInstance'
import ApiService from '@/services/api/ApiService'

const useDeleteStory = () => {
  const queryClient = useQueryClient()
  const userId = ApiService.getUserId()

  return useMutation({
    mutationFn: (storyId: string) => axiosInstance.delete(`/api/stories/${storyId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stories', 'user', userId] })
    },
  })
}

export default useDeleteStory
