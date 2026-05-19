import { IonAvatar, IonIcon } from '@ionic/react'
import { checkmarkOutline, checkmarkDoneOutline, imageOutline, videocamOutline } from 'ionicons/icons'
import ApiService from '@/services/api/ApiService'
import type { EnrichedConversation } from '@/hooks/messaging/useConversations'
import './ConversationItem.css'

interface ConversationItemProps {
  conversation: EnrichedConversation
  onClick: () => void
}

const timeLabel = (iso: string) => {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (diff < 60) return `${diff}s`
  if (diff < 3600) return `${Math.floor(diff / 60)}m`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`
  return `${Math.floor(diff / 86400)}d`
}

const lastMessagePreview = (conv: EnrichedConversation) => {
  const msg = conv.lastMessage
  if (!msg) return null
  if (msg.type === 'Image') return <><IonIcon icon={imageOutline} /> Photo</>
  if (msg.type === 'Video') return <><IonIcon icon={videocamOutline} /> Vidéo</>
  return msg.content
}

const ConversationItem: React.FC<ConversationItemProps> = ({ conversation, onClick }) => {
  const currentUid = ApiService.getUserId()
  const msg = conversation.lastMessage
  const isOwn = msg?.senderId === currentUid
  const isRead = msg ? msg.readBy.some((id) => id !== msg.senderId) : false

  return (
    <button type="button" className="conv-item" onClick={onClick}>
      <div className="conv-item__avatar-wrap">
        <IonAvatar className="conv-item__avatar">
          {conversation.avatarUrl ? (
            <img src={conversation.avatarUrl} alt={conversation.displayName} />
          ) : (
            <div className="conv-item__avatar-placeholder">
              {conversation.displayName[0]?.toUpperCase()}
            </div>
          )}
        </IonAvatar>
        {conversation.isGroup && <span className="conv-item__group-badge">G</span>}
      </div>

      <div className="conv-item__body">
        <div className="conv-item__header">
          <span className={`conv-item__name${!isOwn && conversation.unreadCount > 0 ? ' conv-item__name--unread' : ''}`}>
            {conversation.displayName}
          </span>
          <div className="conv-item__header-right">
            {msg && <span className="conv-item__time">{timeLabel(msg.createdAt)}</span>}
            {!isOwn && conversation.unreadCount > 0 && (
              <span className="conv-item__unread-badge">
                {conversation.unreadCount > 99 ? '99+' : conversation.unreadCount}
              </span>
            )}
          </div>
        </div>
        <div className="conv-item__preview">
          {isOwn && (
            <IonIcon
              icon={isRead ? checkmarkDoneOutline : checkmarkOutline}
              className="conv-item__check"
            />
          )}
          <span className="conv-item__preview-text">{lastMessagePreview(conversation)}</span>
        </div>
      </div>
    </button>
  )
}

export default ConversationItem
