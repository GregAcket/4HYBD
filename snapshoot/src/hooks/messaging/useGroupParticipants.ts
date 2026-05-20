import { useMutation, useQueryClient } from '@tanstack/react-query'
import { addParticipants, removeParticipant } from '@/services/messaging/messagingService'
import { CONVERSATIONS_QUERY_KEY } from './useConversations'

export const useAddParticipants = (conversationId: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (participantIds: string[]) => addParticipants(conversationId, participantIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CONVERSATIONS_QUERY_KEY] })
    },
  })
}

export const useRemoveParticipant = (conversationId: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: string) => removeParticipant(conversationId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CONVERSATIONS_QUERY_KEY] })
    },
  })
}
