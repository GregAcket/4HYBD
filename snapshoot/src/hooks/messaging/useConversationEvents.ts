import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useSignalRConnection } from './SignalRProvider'
import { CONVERSATIONS_QUERY_KEY } from './useConversations'

const useConversationEvents = () => {
  const connection = useSignalRConnection()
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!connection) return
    const invalidate = () => {
      queryClient.invalidateQueries({ queryKey: [CONVERSATIONS_QUERY_KEY] })
    }
    connection.on('ConversationCreated', invalidate)
    return () => {
      connection.off('ConversationCreated', invalidate)
    }
  }, [connection, queryClient])
}

export default useConversationEvents
