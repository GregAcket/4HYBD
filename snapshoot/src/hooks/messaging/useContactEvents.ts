import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useSignalRConnection } from './SignalRProvider'
import { CONTACTS_QUERY_KEY } from '@/hooks/friends/useContacts'

const useContactEvents = () => {
  const connection = useSignalRConnection()
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!connection) return

    const invalidateContacts = () => {
      queryClient.invalidateQueries({ queryKey: CONTACTS_QUERY_KEY })
    }

    const invalidateStories = () => {
      queryClient.invalidateQueries({ queryKey: ['stories'] })
    }

    const invalidateConversations = () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    }

    connection.on('ReceiveContactRequest', invalidateContacts)
    connection.on('ContactRequestAccepted', invalidateContacts)
    connection.on('ContactRequestDeclined', invalidateContacts)
    connection.on('ContactRemoved', invalidateContacts)
    connection.on('NewStoryPosted', invalidateStories)
    connection.on('ReceiveMessage', invalidateConversations)

    return () => {
      connection.off('ReceiveContactRequest', invalidateContacts)
      connection.off('ContactRequestAccepted', invalidateContacts)
      connection.off('ContactRequestDeclined', invalidateContacts)
      connection.off('ContactRemoved', invalidateContacts)
      connection.off('NewStoryPosted', invalidateStories)
      connection.off('ReceiveMessage', invalidateConversations)
    }
  }, [connection, queryClient])
}

export default useContactEvents
