import { useMemo } from 'react'
import ApiService from '@/services/api/ApiService'
import useContacts from './useContacts'

const usePendingFriendRequests = () => {
  const me = ApiService.getUserId()
  const { data: contacts = [] } = useContacts()

  const count = useMemo(
    () => contacts.filter((c) => c.status === 'Pending' && c.contactId === me).length,
    [contacts, me],
  )

  return count
}

export default usePendingFriendRequests
