import axiosInstance from '@/services/api/axiosInstance'
import type { ConversationDto, MessageDto, CreateConversationPayload } from '@/lib/types/messaging'

export const getConversations = async (): Promise<ConversationDto[]> => {
  const res = await axiosInstance.get<ConversationDto[]>('/api/conversations')
  return res.data
}

export const createConversation = async (dto: CreateConversationPayload): Promise<ConversationDto> => {
  const res = await axiosInstance.post<ConversationDto>('/api/conversations', dto)
  return res.data
}

export const addParticipants = async (
  conversationId: string,
  participantIds: string[],
): Promise<ConversationDto> => {
  const res = await axiosInstance.post<ConversationDto>(
    `/api/conversations/${conversationId}/participants`,
    { participantIds },
  )
  return res.data
}

export const removeParticipant = async (
  conversationId: string,
  userId: string,
): Promise<ConversationDto> => {
  const res = await axiosInstance.delete<ConversationDto>(
    `/api/conversations/${conversationId}/participants/${userId}`,
  )
  return res.data
}

export const getMessages = async (conversationId: string): Promise<MessageDto[]> => {
  const res = await axiosInstance.get<MessageDto[]>(`/api/conversations/${conversationId}/messages`)
  return res.data
}

export const markAsRead = async (messageId: string): Promise<void> => {
  await axiosInstance.patch(`/api/messages/${messageId}/read`)
}

export const markConversationAsRead = async (conversationId: string): Promise<void> => {
  await axiosInstance.patch(`/api/conversations/${conversationId}/read`)
}

export const uploadMedia = async (blob: Blob, mimeType: string): Promise<string> => {
  // strip codec params: "video/webm;codecs=vp9,opus" → "webm"
  const ext = mimeType.split('/')[1]?.split(';')[0]?.replace('jpeg', 'jpg') ?? 'bin'
  const file = new File([blob], `media.${ext}`, { type: mimeType.split(';')[0] })
  const form = new FormData()
  form.append('file', file)
  const res = await axiosInstance.post<{ url: string }>('/api/media', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  // Prefix base URL so the returned relative path resolves on device
  const base = (axiosInstance.defaults.baseURL ?? '').replace(/\/$/, '')
  return `${base}${res.data.url}`
}
