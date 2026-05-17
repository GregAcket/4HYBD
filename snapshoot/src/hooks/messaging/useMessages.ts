import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { getMessages } from '@/services/messaging/messagingService'
import type { MessageDto } from '@/lib/types/messaging'

const useMessages = (conversationId: string) => {
  const queryClient = useQueryClient()

  const query = useQuery<MessageDto[]>({
    queryKey: ['messages', conversationId],
    queryFn: () => getMessages(conversationId),
    enabled: !!conversationId,
    staleTime: 5_000,
  })

  const addMessage = useCallback(
    (msg: MessageDto) => {
      if (msg.conversationId !== conversationId) return
      queryClient.setQueryData<MessageDto[]>(['messages', conversationId], (prev) => [
        ...(prev ?? []),
        msg,
      ])
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    },
    [conversationId, queryClient]
  )

  return { ...query, addMessage }
}

export default useMessages
