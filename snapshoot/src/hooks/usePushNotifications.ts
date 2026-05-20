import { useEffect } from 'react'
import { useHistory } from 'react-router-dom'
import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { PushNotifications } from '@capacitor/push-notifications'
import { useSignalRConnection } from '@/hooks/messaging/SignalRProvider'
import ApiService from '@/services/api/ApiService'
import NotificationService from '@/services/notification/notificationService'
import type { MessageDto } from '@/lib/types/messaging'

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
      // Pas de notification si l'utilisateur est déjà sur la page Messages
      if (globalThis.location.pathname === '/tabs/messages') return
      let body = msg.content ?? ''
      if (msg.type === 'Image') body = '📷 Photo'
      else if (msg.type === 'Video') body = '🎥 Vidéo'
      schedule('💬 Nouveau message', body, { type: 'message', conversationId: msg.conversationId }, () => history.push('/tabs/messages'))
    }

    const onContactRequest = () => {
      schedule('👤 Demande d\'ami', 'Quelqu\'un veut vous ajouter', { type: 'friend_request' }, () => history.push('/tabs/profile'))
    }

    const onStory = () => {
      schedule('📸 Nouvelle story', 'Un ami a posté une story', { type: 'story' }, () => history.push('/tabs/home'))
    }

    const onGroup = () => {
      schedule('👥 Nouveau groupe', 'Vous avez été ajouté à un groupe', { type: 'message' }, () => history.push('/tabs/messages'))
    }

    connection.on('ReceiveMessage', onMessage)
    connection.on('ReceiveContactRequest', onContactRequest)
    connection.on('NewStoryPosted', onStory)
    connection.on('ConversationCreated', onGroup)

    return () => {
      connection.off('ReceiveMessage', onMessage)
      connection.off('ReceiveContactRequest', onContactRequest)
      connection.off('NewStoryPosted', onStory)
      connection.off('ConversationCreated', onGroup)
    }
  }, [connection, history])
}

export default usePushNotifications
