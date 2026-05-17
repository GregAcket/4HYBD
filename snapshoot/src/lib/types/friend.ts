export type ContactStatus = 'Pending' | 'Accepted' | 'Declined'

export interface Contact {
  id: string
  userId: string
  contactId: string
  status: ContactStatus
  createdAt: string
}
