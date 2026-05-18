import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import * as signalR from '@microsoft/signalr'
import { Capacitor } from '@capacitor/core'
import ApiService from '@/services/api/ApiService'
import useAuthStore from '@/store/useAuthStore'

const DEVICE_IP = import.meta.env.VITE_DEVICE_IP || '192.168.0.2'
const isAndroid = Capacitor.getPlatform() === 'android'
const HUB_URL = isAndroid
  ? `http://${DEVICE_IP}:8080/hubs/chat`
  : 'http://localhost:8080/hubs/chat'

const SignalRContext = createContext<signalR.HubConnection | null>(null)

export const SignalRProvider = ({ children }: { children: ReactNode }) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const [connection, setConnection] = useState<signalR.HubConnection | null>(null)

  useEffect(() => {
    if (!isAuthenticated) return

    const conn = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, {
        accessTokenFactory: () => ApiService.getToken() ?? '',
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Warning)
      .build()

    let cancelled = false
    conn
      .start()
      .then(() => {
        if (!cancelled) setConnection(conn)
      })
      .catch((err) => console.error('SignalR connection error:', err))

    return () => {
      cancelled = true
      conn.stop()
      setConnection(null)
    }
  }, [isAuthenticated])

  return <SignalRContext.Provider value={connection}>{children}</SignalRContext.Provider>
}

//esling-disable-next-line react-refresh/only-export-components 
export const useSignalRConnection = () => useContext(SignalRContext)
