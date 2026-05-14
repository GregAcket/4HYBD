import axiosInstance from '@/services/api/axiosInstance'
import { DEFAULT_ERROR, USER_DELETE_ERROR, USER_NOT_FOUND } from '@/lib/constants/error.constants'
import type { Message } from '@/lib/types/text'
import type { UserProfile } from '@/lib/types/user'
import { AxiosError } from 'axios'

class UserService {
  public static async getProfile(userId: string): Promise<UserProfile> {
    const res = await axiosInstance.get(`/api/users/${userId}`)
    return res.data
  }

  public static async deleteAllStories(userId: string): Promise<Message> {
    try {
      await axiosInstance.delete(`/api/users/${userId}/stories`)
      return { title: 'Stories supprimées avec succès', description: '' }
    } catch (e) {
      const status = (e as AxiosError)?.response?.status ?? 500
      if (status === 404) return USER_NOT_FOUND
      return DEFAULT_ERROR
    }
  }

  public static async deleteAccount(userId: string): Promise<Message> {
    try {
      await axiosInstance.delete(`/api/users/${userId}`)
      return { title: 'Compte supprimé avec succès', description: '' }
    } catch (e) {
      const status = (e as AxiosError)?.response?.status ?? 500
      if (status === 404) return USER_NOT_FOUND
      return USER_DELETE_ERROR
    }
  }
}

export default UserService
