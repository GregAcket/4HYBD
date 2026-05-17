import { useMutation, useQueryClient } from '@tanstack/react-query'
import ContactService from '@/services/messaging/contactService'
import type { ContactStatus } from '@/lib/types/friend'
import { CONTACTS_QUERY_KEY } from './useContacts'

export type FriendRequestResponse = 'Accepted' | 'Declined'

interface RespondVariables {
  requesterId: string
  response: FriendRequestResponse
}

const useRespondFriendRequest = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ requesterId, response }: RespondVariables) =>
      ContactService.updateStatus(requesterId, response as ContactStatus),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONTACTS_QUERY_KEY })
    },
  })
}

export default useRespondFriendRequest
