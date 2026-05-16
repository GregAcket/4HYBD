import type { UserProfile, UpdateUserPayload } from './user'

export interface UserState {
  profile: UserProfile | null
  loading: boolean
  error: string | null
  fetchProfile: () => Promise<void>
  clearProfile: () => void
  updateProfile: (payload: UpdateUserPayload) => Promise<boolean>
}
