import { useEffect, useState } from 'react'
import ApiService from '@/services/api/ApiService'
import UserService from '@/services/user/userService'
import type { UserProfile } from '@/lib/types/user'

const useProfile = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchProfile = async () => {
    setLoading(true)
    setError(null)
    const userId = ApiService.getUserId()
    if (!userId) {
      setError('Session introuvable')
      setLoading(false)
      return
    }
    try {
      const data = await UserService.getProfile(userId)
      setProfile(data)
    } catch {
      setError('Impossible de charger le profil')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  return { profile, loading, error, refetch: fetchProfile }
}

export default useProfile
