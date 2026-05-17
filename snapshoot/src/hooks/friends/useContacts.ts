import { useQuery } from '@tanstack/react-query'
import ContactService from '@/services/messaging/contactService'

export const CONTACTS_QUERY_KEY = ['contacts'] as const

const useContacts = () => {
  return useQuery({
    queryKey: CONTACTS_QUERY_KEY,
    queryFn: () => ContactService.list(),
    staleTime: 60 * 1000,
  })
}

export default useContacts
