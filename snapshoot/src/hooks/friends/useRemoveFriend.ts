import { useMutation, useQueryClient } from '@tanstack/react-query'
import ContactService from '@/services/messaging/contactService'
import { CONTACTS_QUERY_KEY } from './useContacts'

const useRemoveFriend = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (contactId: string) => ContactService.remove(contactId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONTACTS_QUERY_KEY })
    },
  })
}

export default useRemoveFriend
