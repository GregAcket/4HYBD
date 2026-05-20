export const MESSAGES_PATH = '/tabs/messages'

export const conversationLink = (conversationId: string) =>
  `${MESSAGES_PATH}/${encodeURIComponent(conversationId)}`
