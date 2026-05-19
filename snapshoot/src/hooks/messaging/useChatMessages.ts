import { useCallback, useEffect, useRef } from 'react'
import { HubConnectionState } from '@microsoft/signalr'
import { useSignalRConnection } from './SignalRProvider'
import type { MessageDto } from '@/lib/types/messaging'

const useChatMessages = (onMessage: (msg: MessageDto) => void) => {
  const connection = useSignalRConnection()
  const onMessageRef = useRef(onMessage)
  onMessageRef.current = onMessage

  useEffect(() => {
    if (!connection) return
    const handler = (msg: MessageDto) => onMessageRef.current(msg)
    connection.on('ReceiveMessage', handler)
    return () => {
      connection.off('ReceiveMessage', handler)
    }
  }, [connection])

  const sendMessage = useCallback(
    (conversationId: string, content: string, type = 'Text', mediaUrl?: string) => {
      if (!connection || connection.state !== HubConnectionState.Connected) {
        console.warn('[useChatMessages] Cannot send: connection not ready', connection?.state)
        return
      }
      connection
        .invoke('SendMessage', conversationId, content, type, mediaUrl ?? null)
        .catch(console.error)
    },
    [connection]
  )

  return { sendMessage }
}

export default useChatMessages
