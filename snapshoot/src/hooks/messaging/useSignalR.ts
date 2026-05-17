import { useEffect, useRef, useCallback } from 'react'
import * as signalR from '@microsoft/signalr'
import { Capacitor } from '@capacitor/core'
import ApiService from '@/services/api/ApiService'
import type { MessageDto } from '@/lib/types/messaging'

const DEVICE_IP = import.meta.env.VITE_DEVICE_IP || '192.168.0.2'
const isAndroid = Capacitor.getPlatform() === 'android'
const HUB_URL = isAndroid
  ? `http://${DEVICE_IP}:8080/hubs/chat`
  : 'http://localhost:8080/hubs/chat'

const useSignalR = (onMessage: (msg: MessageDto) => void) => {
  const connectionRef = useRef<signalR.HubConnection | null>(null)
  const onMessageRef = useRef(onMessage)
  onMessageRef.current = onMessage

  useEffect(() => {
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, {
        accessTokenFactory: () => ApiService.getToken() ?? '',
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Warning)
      .build()

    connection.on('ReceiveMessage', (msg: MessageDto) => {
      onMessageRef.current(msg)
    })

    connection.start().catch((err) => console.error('SignalR connection error:', err))
    connectionRef.current = connection

    return () => {
      connection.stop()
    }
  }, [])

  const sendMessage = useCallback(
    (conversationId: string, content: string, type = 'Text', mediaUrl?: string) => {
      connectionRef.current
        ?.invoke('SendMessage', conversationId, content, type, mediaUrl ?? null)
        .catch(console.error)
    },
    []
  )

  return { sendMessage }
}

export default useSignalR
