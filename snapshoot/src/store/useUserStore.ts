import { create } from 'zustand'
import queryClient from '@/lib/queryClient'
import ApiService from '@/services/api/ApiService'
import UserService from '@/services/user/userService'
import { PROFILE_QUERY_KEY } from '@/lib/constants/query.constants'
import type { UserState } from '@/lib/types/store'
import type { UpdateUserPayload } from '@/lib/types/user'
import useAuthStore from '@/store/useAuthStore'

const useUserStore = create<UserState>((set) => ({
  profile: null,
  loading: false,
  error: null,

  fetchProfile: async () => {
    const userId = ApiService.getUserId()
    if (!userId) {
      set({ error: 'Session introuvable', loading: false })
      return
    }
    set({ loading: true, error: null })
    try {
      const data = await queryClient.fetchQuery({
        queryKey: PROFILE_QUERY_KEY,
        queryFn: () => UserService.getProfile(userId),
      })
      queryClient.setQueryData(['users', userId], data)
      set({ profile: data, loading: false })
    } catch {
      set({ error: 'Impossible de charger le profil', loading: false })
    }
  },

  clearProfile: () => {
    queryClient.removeQueries({ queryKey: PROFILE_QUERY_KEY })
    set({ profile: null, error: null })
  },

  updateProfile: async (payload: UpdateUserPayload) => {
    const userId = ApiService.getUserId()
    if (!userId) return false
    try {
      const updated = await UserService.updateProfile(userId, payload)
      queryClient.setQueryData(PROFILE_QUERY_KEY, updated)
      queryClient.setQueryData(['users', userId], updated)
      set({ profile: updated })
      return true
    } catch {
      return false
    }
  },
}))

useAuthStore.subscribe((state, prev) => {
  if (prev.isAuthenticated && !state.isAuthenticated) {
    useUserStore.getState().clearProfile()
  }
})

export default useUserStore
