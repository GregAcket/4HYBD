import { useMemo } from 'react'
import ApiService from '@/services/api/ApiService'
import type { UserProfile } from '@/lib/types/user'
import useContacts from './useContacts'
import useAllUsers from './useAllUsers'

export type SearchField = 'username' | 'email' 

const useUserSearch = (search: string, field: SearchField) => {
  const me = ApiService.getUserId()
  const { data: contacts = [] } = useContacts()
  const { data: users = [], isLoading } = useAllUsers()

  const friendIds = useMemo(() => {
    const ids = new Set<string>()
    for (const c of contacts) {
      if (c.status !== 'Accepted') continue
      ids.add(c.userId === me ? c.contactId : c.userId)
    }
    return ids
  }, [contacts, me])

  const results = useMemo<UserProfile[]>(() => {
    const q = search.trim().toLowerCase()
    if (!q) return []
    return users.filter((u) => {
      if (u.uid === me) return false
      if (friendIds.has(u.uid)) return false
      if (field === 'email') return u.email.toLowerCase().includes(q)
      return u.pseudo.toLowerCase().includes(q)
    })
  }, [users, search, field, me, friendIds])

  return { results, loading: isLoading }
}

export default useUserSearch
