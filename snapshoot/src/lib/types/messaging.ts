export interface MessageDto {
  id: string
  conversationId: string
  senderId: string
  type: 'Text' | 'Image' | 'Video'
  content: string | null
  mediaUrl: string | null
  createdAt: string
  readBy: string[]
}

export interface ConversationDto {
  id: string
  name: string | null
  createdAt: string
  participantIds: string[]
  lastMessage: MessageDto | null
  unreadCount: number
}

export interface CreateConversationPayload {
  name?: string
  participantIds: string[]
}

export interface AddParticipantsPayload {
  participantIds: string[]
}
