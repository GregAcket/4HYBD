import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useSignalRConnection } from './SignalRProvider'
import { CONTACTS_QUERY_KEY } from '@/hooks/friends/useContacts'

const useContactEvents = () => {
  const connection = useSignalRConnection()
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!connection) return
    const invalidate = () => {
      queryClient.invalidateQueries({ queryKey: CONTACTS_QUERY_KEY })
    }
    connection.on('ReceiveContactRequest', invalidate)
    connection.on('ContactRequestAccepted', invalidate)
    return () => {
      connection.off('ReceiveContactRequest', invalidate)
      connection.off('ContactRequestAccepted', invalidate)
    }
  }, [connection, queryClient])
}

export default useContactEvents
