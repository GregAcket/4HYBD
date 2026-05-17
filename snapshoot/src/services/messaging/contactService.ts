import axiosInstance from '@/services/api/axiosInstance'
import type { Contact, ContactStatus } from '@/lib/types/friend'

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

  public static async updateStatus(contactId: string, status: ContactStatus): Promise<void> {
    await axiosInstance.patch(`/api/contacts/${contactId}`, { status })
  }
}

export default ContactService
