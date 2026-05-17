import { useMutation, useQueryClient } from '@tanstack/react-query'
import ContactService from '@/services/messaging/contactService'
import { CONTACTS_QUERY_KEY } from './useContacts'

const useAddFriend = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (contactId: string) => ContactService.add(contactId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONTACTS_QUERY_KEY })
    },
  })
}

export default useAddFriend
