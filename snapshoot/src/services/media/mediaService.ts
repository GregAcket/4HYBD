import axiosInstance from '@/services/api/axiosInstance'

class MediaService {
  public static async uploadFile(file: File): Promise<string> {
    const formData = new FormData()
    formData.append('file', file)
    const res = await axiosInstance.post('/api/media', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    const baseUrl = axiosInstance.defaults.baseURL ?? ''
    return `${baseUrl}${res.data.url}`
  }
}

export default MediaService
