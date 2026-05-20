import { useEffect } from 'react'
import { useHistory } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { PushNotifications } from '@capacitor/push-notifications'
import { useSignalRConnection } from '@/hooks/messaging/SignalRProvider'
import ApiService from '@/services/api/ApiService'
import NotificationService from '@/services/notification/notificationService'
import type { MessageDto } from '@/lib/types/messaging'
import { type EnrichedConversation, CONVERSATIONS_QUERY_KEY } from '@/hooks/messaging/useConversations'

let notifId = 1

const CHANNEL_ID = 'snapshoot'

const schedule = (title: string, body: string, extra: Record<string, string>, onClicked?: () => void) => {
  if (Capacitor.isNativePlatform()) {
    return LocalNotifications.schedule({
      notifications: [{ id: notifId++, title, body, channelId: CHANNEL_ID, extra }],
    }).catch(console.error)
  }
  if (!('Notification' in globalThis) || Notification.permission !== 'granted') return
  const notif = new Notification(title, { body })
  if (onClicked) notif.onclick = () => { globalThis.focus?.(); onClicked() }
}

const usePushNotifications = () => {
  const connection = useSignalRConnection()
  const history = useHistory()
  const queryClient = useQueryClient()

  // Demande de permission Web Notifications (navigateur uniquement)
  useEffect(() => {
    if (Capacitor.isNativePlatform()) return
    if ('Notification' in globalThis && Notification.permission === 'default')
      Notification.requestPermission()
  }, [])

  // Setup: channel + permissions + FCM token
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return

    const setup = async () => {
      await LocalNotifications.createChannel({
        id: CHANNEL_ID,
        name: 'Snapshoot',
        importance: 4,
        vibration: true,
        sound: 'default',
      })

      await LocalNotifications.requestPermissions()

      const pushPerm = await PushNotifications.requestPermissions()
      if (pushPerm.receive !== 'granted') return

      await PushNotifications.register()
    }

    setup()

    // FCM token → backend (pour les notifications en arrière-plan)
    const regListener = PushNotifications.addListener('registration', ({ value }) => {
      NotificationService.registerToken(value).catch(console.warn)
    })

    // FCM reçu en foreground → ignoré (SignalR affiche déjà la notification via LocalNotifications)
    const fgListener = PushNotifications.addListener('pushNotificationReceived', () => {})

    // Tap sur une notification FCM (app en arrière-plan)
    const tapListener = PushNotifications.addListener(
      'pushNotificationActionPerformed',
      ({ notification }) => {
        const type = notification.data?.type
        if (type === 'message' || type === 'group_added') history.push('/tabs/messages')
        else if (type === 'friend_request') history.push('/tabs/profile')
        else if (type === 'story') history.push('/tabs/home')
      },
    )

    return () => {
      regListener.then((l) => l.remove())
      fgListener.then((l) => l.remove())
      tapListener.then((l) => l.remove())
    }
  }, [history])

  // Tap sur une notification locale (app en foreground)
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return

    const tapListener = LocalNotifications.addListener(
      'localNotificationActionPerformed',
      ({ notification }) => {
        const extra = notification.extra as Record<string, string> | undefined
        if (!extra) return
        if (extra.type === 'message') history.push('/tabs/messages')
        else if (extra.type === 'friend_request') history.push('/tabs/profile')
        else if (extra.type === 'story') history.push('/tabs/home')
      },
    )

    return () => {
      tapListener.then((l) => l.remove())
    }
  }, [history])

  // Notifications foreground via SignalR
  useEffect(() => {
    if (!connection) return

    const currentUid = ApiService.getUserId()

    const onMessage = (msg: MessageDto) => {
      if (msg.senderId === currentUid) return
      if (globalThis.location.pathname === '/tabs/messages') return

      const conversations = queryClient.getQueryData<EnrichedConversation[]>(
        [CONVERSATIONS_QUERY_KEY, currentUid]
      )
      const conv = conversations?.find((c) => c.id === msg.conversationId)
      const sender = conv?.participants.find((p) => p.uid.toLowerCase() === msg.senderId.toLowerCase())
      const senderName = sender?.pseudo ?? 'Quelqu\'un'

      let body = msg.content ?? ''
      if (msg.type === 'Image') body = '📷 Photo'
      else if (msg.type === 'Video') body = '🎥 Vidéo'
      schedule(`💬 ${senderName}`, body, { type: 'message', conversationId: msg.conversationId }, () => history.push('/tabs/messages'))
    }

    const onContactRequest = (payload: { senderId: string; senderPseudo?: string }) => {
      const name = payload.senderPseudo ?? 'Quelqu\'un'
      schedule('👤 Demande d\'ami', `${name} vous a envoyé une demande d'ami`, { type: 'friend_request' }, () => history.push('/tabs/friends'))
    }

    const onStory = (payload: { authorId: string; authorPseudo?: string }) => {
      const name = payload.authorPseudo ?? 'Un ami'
      schedule('📸 Nouvelle story', `${name} a publié une nouvelle story`, { type: 'story' }, () => history.push('/tabs/home'))
    }

    const onGroup = (conv: { name: string | null }) => {
      const label = conv.name ? `"${conv.name}"` : 'un groupe'
      schedule('👥 Nouveau groupe', `Vous avez été ajouté à ${label}`, { type: 'group_added' }, () => history.push('/tabs/messages'))
    }

    const onAddedToGroup = (conv: { name: string | null }) => {
      const label = conv.name ? `"${conv.name}"` : 'un groupe'
      schedule('👥 Nouveau groupe', `Vous avez été ajouté à ${label}`, { type: 'group_added' }, () => history.push('/tabs/messages'))
    }

    connection.on('ReceiveMessage', onMessage)
    connection.on('ReceiveContactRequest', onContactRequest)
    connection.on('NewStoryPosted', onStory)
    connection.on('ConversationCreated', onGroup)
    connection.on('AddedToGroup', onAddedToGroup)

    return () => {
      connection.off('ReceiveMessage', onMessage)
      connection.off('ReceiveContactRequest', onContactRequest)
      connection.off('NewStoryPosted', onStory)
      connection.off('ConversationCreated', onGroup)
      connection.off('AddedToGroup', onAddedToGroup)
    }
  }, [connection, history, queryClient])
}

export default usePushNotifications
