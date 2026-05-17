export type ContactStatus = 'Pending' | 'Accepted' | 'Blocked'

export interface Contact {
  id: string
  userId: string
  contactId: string
  status: ContactStatus
  createdAt: string
}
