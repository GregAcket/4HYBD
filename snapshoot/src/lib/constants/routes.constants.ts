export const MESSAGES_PATH = '/tabs/messages'

export const directConversationLink = (uid: string) =>
  `${MESSAGES_PATH}?with=${encodeURIComponent(uid)}`
