import { createConversation } from "@/services/messaging/messagingService"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { HubConnectionState } from "@microsoft/signalr"
import { CreateConversationPayload } from "@/lib/types/messaging"
import { CONVERSATIONS_QUERY_KEY } from "../messaging/useConversations"
import { useSignalRConnection } from "../messaging/SignalRProvider"

const useCreateGroup = () => {
    const queryClient = useQueryClient()
    const connection = useSignalRConnection()

    return useMutation({
        mutationFn: (payload: CreateConversationPayload) => createConversation(payload),
        onSuccess: async (conversation) => {
            if (connection && connection.state === HubConnectionState.Connected) {
                try {
                    await connection.invoke('JoinConversation', conversation.id)
                } catch (err) {
                    console.error('[useCreateGroup] JoinConversation failed', err)
                }
            }
            queryClient.invalidateQueries({ queryKey: [CONVERSATIONS_QUERY_KEY] })
        },
    })
}

export default useCreateGroup
