import { useQuery } from '@tanstack/react-query'
import axiosInstance from '@/services/api/axiosInstance'
import ApiService from '@/services/api/ApiService'
import { getConversations } from '@/services/messaging/messagingService'
import type { ConversationDto } from '@/lib/types/messaging'
import type { UserProfile } from '@/lib/types/user'

export interface EnrichedConversation extends ConversationDto {
  participants: UserProfile[]
  displayName: string
  avatarUrl: string | null
  isGroup: boolean
}

export const CONVERSATIONS_QUERY_KEY = 'conversations'

const useConversations = () => {
  const currentUid = ApiService.getUserId()

  return useQuery<EnrichedConversation[]>({
    queryKey: [CONVERSATIONS_QUERY_KEY, currentUid],
    queryFn: async () => {
      const myUid = ApiService.getUserId()?.toLowerCase() ?? ''
      const conversations = await getConversations()
      if (conversations.length === 0) return []

      const allIds = [...new Set(conversations.flatMap((c) => c.participantIds))]
      const res = await axiosInstance.get<UserProfile[]>('/api/users/internal', {
        params: { ids: allIds },
        paramsSerializer: { indexes: null },
      })
      const usersById = new Map(res.data.map((u) => [u.uid.toLowerCase(), u]))

      return conversations.map((conv) => {
        const participants = conv.participantIds
          .map((id) => usersById.get(id.toLowerCase()))
          .filter(Boolean) as UserProfile[]

        const others = participants.filter((p) => p.uid.toLowerCase() !== myUid)
        const isGroup = conv.participantIds.length > 2 || conv.name !== null
        const displayName = conv.name ?? others[0]?.pseudo ?? 'Conversation'
        const avatarUrl = isGroup ? null : (others[0]?.avatarUrl ?? null)

        return { ...conv, participants, displayName, avatarUrl, isGroup }
      })
    },
    staleTime: 30_000,
  })
}

export default useConversations
