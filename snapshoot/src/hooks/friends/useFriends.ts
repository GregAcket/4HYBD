import { useMemo } from 'react'
import ApiService from '@/services/api/ApiService'
import type { UserProfile } from '@/lib/types/user'
import useContacts from './useContacts'
import useAllUsers from './useAllUsers'

const useFriends = (search: string) => {
  const me = ApiService.getUserId()
  const { data: contacts = [], isLoading: contactsLoading } = useContacts()
  const { data: users = [], isLoading: usersLoading } = useAllUsers()

  const friends = useMemo<UserProfile[]>(() => {
    const accepted = contacts.filter((c) => c.status === 'Accepted')
    const friendIds = new Set(
      accepted.map((c) => (c.userId === me ? c.contactId : c.userId)),
    )
    const list = users.filter((u) => friendIds.has(u.uid))
    const q = search.trim().toLowerCase()
    if (!q) return list
    return list.filter((u) => u.pseudo.toLowerCase().includes(q))
  }, [contacts, users, search, me])

  return {
    friends,
    total: contacts.filter((c) => c.status === 'Accepted').length,
    loading: contactsLoading || usersLoading,
  }
}

export default useFriends
