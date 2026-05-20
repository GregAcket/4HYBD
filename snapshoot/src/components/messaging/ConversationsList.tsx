import { IonSpinner, IonText } from '@ionic/react'
import ConversationItem from './ConversationItem'
import type { EnrichedConversation } from '@/hooks/messaging/useConversations'

interface ConversationsListProps {
  conversations: EnrichedConversation[]
  isLoading: boolean
  isError: boolean
  onSelect: (conversation: EnrichedConversation) => void
}

const ConversationsList: React.FC<ConversationsListProps> = ({
  conversations,
  isLoading,
  isError,
  onSelect,
}) => {
  if (isLoading) {
    return (
      <div className="messages__loading">
        <IonSpinner name="crescent" />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="messages__empty">
        <IonText color="medium">Failed to load conversations</IonText>
      </div>
    )
  }

  if (conversations.length === 0) {
    return (
      <div className="messages__empty">
        <IonText color="medium">No conversations yet</IonText>
      </div>
    )
  }

  return (
    <div className="messages__list">
      {conversations.map((conv) => (
        <ConversationItem
          key={conv.id}
          conversation={conv}
          onClick={() => onSelect(conv)}
        />
      ))}
    </div>
  )
}

export default ConversationsList
