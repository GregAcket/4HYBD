import { useMemo } from 'react'
import ApiService from '@/services/api/ApiService'
import type { UserProfile } from '@/lib/types/user'
import type { ContactStatus } from '@/lib/types/friend'
import useContacts from './useContacts'
import useAllUsers from './useAllUsers'

export interface FriendEntry {
  user: UserProfile
  status: ContactStatus
  incoming: boolean
}

const useFriends = (search: string) => {
  const me = ApiService.getUserId()
  const { data: contacts = [], isLoading: contactsLoading } = useContacts()
  const { data: users = [], isLoading: usersLoading } = useAllUsers()

  const usersByUid = useMemo(() => {
    const map = new Map<string, UserProfile>()
    for (const u of users) map.set(u.uid, u)
    return map
  }, [users])

  const entries = useMemo<FriendEntry[]>(() => {
    const list: FriendEntry[] = []
    for (const c of contacts) {
      if (c.status !== 'Accepted' && c.status !== 'Pending') continue
      const otherId = c.userId === me ? c.contactId : c.userId
      const user = usersByUid.get(otherId)
      if (!user) continue
      list.push({
        user,
        status: c.status,
        incoming: c.contactId === me,
      })
    }
    const q = search.trim().toLowerCase()
    const filtered = q
      ? list.filter((e) => e.user.pseudo.toLowerCase().includes(q))
      : list
    return filtered.sort((a, b) => {
      if (a.status !== b.status) return a.status === 'Accepted' ? -1 : 1
      return a.user.pseudo.localeCompare(b.user.pseudo)
    })
  }, [contacts, usersByUid, search, me])

  return {
    entries,
    total: contacts.filter((c) => c.status === 'Accepted').length,
    loading: contactsLoading || usersLoading,
  }
}

export default useFriends
