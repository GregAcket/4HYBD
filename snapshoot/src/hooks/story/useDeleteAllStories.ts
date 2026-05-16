import { useMutation, useQueryClient } from '@tanstack/react-query'
import axiosInstance from '@/services/api/axiosInstance'

type DeleteAllStoriesResponse = {
  deleted: number
}

const useDeleteAllStories = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const res = await axiosInstance.delete<DeleteAllStoriesResponse>('/api/stories')
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stories'] })
    },
  })
}

export default useDeleteAllStories
