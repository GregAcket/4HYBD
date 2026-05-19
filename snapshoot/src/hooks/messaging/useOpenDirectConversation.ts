import { useCallback } from 'react'
import { HubConnectionState } from '@microsoft/signalr'
import { useQueryClient } from '@tanstack/react-query'
import ApiService from '@/services/api/ApiService'
import axiosInstance from '@/services/api/axiosInstance'
import { createConversation } from '@/services/messaging/messagingService'
import { useSignalRConnection } from './SignalRProvider'
import {
  CONVERSATIONS_QUERY_KEY,
  type EnrichedConversation,
} from './useConversations'
import type { UserProfile } from '@/lib/types/user'

const findDirect = (
  conversations: EnrichedConversation[],
  myUid: string,
  targetUid: string,
): EnrichedConversation | undefined => {
  const me = myUid.toLowerCase()
  const target = targetUid.toLowerCase()
  return conversations.find((c) => {
    if (c.isGroup) return false
    if (c.participantIds.length !== 2) return false
    const ids = c.participantIds.map((i) => i.toLowerCase())
    return ids.includes(me) && ids.includes(target)
  })
}

const fetchProfile = async (uid: string): Promise<UserProfile | undefined> => {
  try {
    const res = await axiosInstance.get<UserProfile[]>('/api/users/internal', {
      params: { ids: [uid] },
      paramsSerializer: { indexes: null },
    })
    return res.data[0]
  } catch (err) {
    console.error('[useOpenDirectConversation] fetch profile failed', err)
    return undefined
  }
}

const useOpenDirectConversation = () => {
  const queryClient = useQueryClient()
  const connection = useSignalRConnection()

  return useCallback(
    async (
      targetUid: string,
      conversations: EnrichedConversation[],
    ): Promise<EnrichedConversation> => {
      const myUid = ApiService.getUserId()?.toLowerCase() ?? ''

      const existing = findDirect(conversations, myUid, targetUid)
      if (existing) return existing

      const created = await createConversation({ participantIds: [targetUid] })

      if (connection && connection.state === HubConnectionState.Connected) {
        try {
          await connection.invoke('JoinConversation', created.id)
        } catch (err) {
          console.error('[useOpenDirectConversation] JoinConversation failed', err)
        }
      }

      await queryClient.invalidateQueries({ queryKey: [CONVERSATIONS_QUERY_KEY] })

      const otherId = created.participantIds.find(
        (id) => id.toLowerCase() !== myUid,
      )
      const otherProfile = otherId ? await fetchProfile(otherId) : undefined

      return {
        ...created,
        participants: otherProfile ? [otherProfile] : [],
        displayName: otherProfile?.pseudo ?? 'Conversation',
        avatarUrl: otherProfile?.avatarUrl ?? null,
        isGroup: false,
      }
    },
    [connection, queryClient],
  )
}

export default useOpenDirectConversation
