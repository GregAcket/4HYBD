import { createConversation } from "@/services/messaging/messagingService"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { CreateConversationPayload } from "@/lib/types/messaging"
import { CONVERSATIONS_QUERY_KEY } from "../messaging/useConversations"

const useCreateGroup = () => {

    const queryClient = useQueryClient()
    
    return useMutation({
        mutationFn: (payload: CreateConversationPayload) => createConversation(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [CONVERSATIONS_QUERY_KEY] })
        },
    })

}

export default useCreateGroup