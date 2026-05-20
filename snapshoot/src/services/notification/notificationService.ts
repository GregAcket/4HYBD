import axiosInstance from '@/services/api/axiosInstance'

class NotificationService {
  static async registerToken(token: string): Promise<void> {
    await axiosInstance.post('/api/users/device-token', { token })
  }
}

export default NotificationService
