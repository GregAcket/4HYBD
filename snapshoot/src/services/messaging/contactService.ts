import axiosInstance from '@/services/api/axiosInstance'
import type { Contact } from '@/lib/types/friend'

class ContactService {
  public static async list(): Promise<Contact[]> {
    const res = await axiosInstance.get<Contact[]>('/api/contacts')
    return res.data
  }

  public static async add(contactId: string): Promise<void> {
    await axiosInstance.post('/api/contacts', { contactId })
  }

  public static async remove(contactId: string): Promise<void> {
    await axiosInstance.delete(`/api/contacts/${contactId}`)
  }
}

export default ContactService
