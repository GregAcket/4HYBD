import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  IonActionSheet,
  IonAvatar,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonInput,
  IonModal,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/react'
import {
  arrowBackOutline,
  attachOutline,
  cameraOutline,
  closeOutline,
  imageOutline,
  sendOutline,
  settingsOutline,
  videocamOutline,
} from 'ionicons/icons'
import ApiService from '@/services/api/ApiService'
import useMessages from '@/hooks/messaging/useMessages'
import useChatMessages from '@/hooks/messaging/useChatMessages'
import useContacts from '@/hooks/friends/useContacts'
import { uploadMedia, markConversationAsRead } from '@/services/messaging/messagingService'
import CameraCapture from '@/components/stories/CameraCapture'
import GroupSettingsModal from '@/components/messaging/GroupSettingsModal'
import type { CapturedMedia } from '@/store/useStoryCreationStore'
import type { EnrichedConversation } from '@/hooks/messaging/useConversations'
import './ConversationView.css'

interface ConversationViewProps {
  conversation: EnrichedConversation
  onBack: () => void
}

const ConversationView: React.FC<ConversationViewProps> = ({ conversation, onBack }) => {
  const currentUid = ApiService.getUserId()
  const [text, setText] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState(false)
  const [showAttach, setShowAttach] = useState(false)
  const [showCamera, setShowCamera] = useState(false)
  const [showGroupSettings, setShowGroupSettings] = useState(false)
  const imageInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)
  const bottomRef = useRef<HTMLDivElement | null>(null)

  const queryClient = useQueryClient()
  const { data: messages = [], isLoading, addMessage } = useMessages(conversation.id)
  const { sendMessage } = useChatMessages(addMessage)
  const { data: contacts = [], isLoading: contactsLoading } = useContacts()

  const otherParticipant = conversation.isGroup
    ? null
    : conversation.participants.find(
        (p) => p.uid.toLowerCase() !== currentUid?.toLowerCase(),
      )

  // Si une personne n'est plus dans les contacts, la conversation est bloquée
  const isBlocked =
    !conversation.isGroup &&
    !contactsLoading &&
    !!otherParticipant &&
    !contacts.some(
      (c) =>
        c.status === 'Accepted' &&
        ((c.userId.toLowerCase() === currentUid?.toLowerCase() &&
          c.contactId.toLowerCase() === otherParticipant.uid.toLowerCase()) ||
          (c.contactId.toLowerCase() === currentUid?.toLowerCase() &&
            c.userId.toLowerCase() === otherParticipant.uid.toLowerCase())),
    )

  useEffect(() => {
    markConversationAsRead(conversation.id).then(() => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    })
  }, [conversation.id, queryClient])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (isBlocked) return
    const trimmed = text.trim()
    if (!trimmed) return
    console.log('Sending message:', trimmed)
    sendMessage(conversation.id, trimmed, 'Text')
    setText('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleMediaBlob = async (blob: Blob, mimeType: string) => {
    if (isBlocked) return
    const type = mimeType.startsWith('video/') ? 'Video' : 'Image'
    setUploading(true)
    setUploadError(false)
    try {
      const url = await uploadMedia(blob, mimeType)
      sendMessage(conversation.id, '', type, url)
    } catch (e) {
      console.error('[ConversationView] upload failed', e)
      setUploadError(true)
    } finally {
      setUploading(false)
    }
  }

  const handleCameraCapture = (media: CapturedMedia) => {
    handleMediaBlob(media.blob, media.mimeType)
  }

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleMediaBlob(file, file.type)
    e.target.value = ''
  }

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonButton fill="clear" onClick={onBack}>
              <IonIcon icon={arrowBackOutline} />
            </IonButton>
          </IonButtons>
          <IonAvatar slot="start" className="conv-view__header-avatar">
            {conversation.avatarUrl ? (
              <img src={conversation.avatarUrl} alt={conversation.displayName} />
            ) : (
              <div className="conv-view__header-placeholder">
                {conversation.displayName[0]?.toUpperCase()}
              </div>
            )}
          </IonAvatar>
          <IonTitle>{conversation.displayName}</IonTitle>
          {conversation.isGroup && (
            <IonButtons slot="end">
              <IonButton fill="clear" onClick={() => setShowGroupSettings(true)}>
                <IonIcon icon={settingsOutline} />
              </IonButton>
            </IonButtons>
          )}
        </IonToolbar>
      </IonHeader>

      <IonContent className="conv-view__content">
        {isLoading && (
          <div className="conv-view__loading">
            <IonSpinner name="crescent" />
          </div>
        )}

        <div className="conv-view__messages">
          {messages.map((msg) => {
            const isOwn = msg.senderId === currentUid
            const sender = conversation.participants.find((p) => p.uid === msg.senderId)

            return (
              <div
                key={msg.id}
                className={`conv-view__bubble-wrap ${isOwn ? 'conv-view__bubble-wrap--own' : ''}`}
              >
                {!isOwn && (
                  <IonAvatar className="conv-view__bubble-avatar">
                    {sender?.avatarUrl ? (
                      <img src={sender.avatarUrl} alt={sender.pseudo} />
                    ) : (
                      <div className="conv-view__bubble-placeholder">
                        {sender?.pseudo[0]?.toUpperCase()}
                      </div>
                    )}
                  </IonAvatar>
                )}
                <div className={`conv-view__bubble ${isOwn ? 'conv-view__bubble--own' : ''}`}>
                  {!isOwn && conversation.isGroup && (
                    <span className="conv-view__sender">{sender?.pseudo}</span>
                  )}
                  {msg.type === 'Text' && <p className="conv-view__text">{msg.content}</p>}
                  {msg.type === 'Image' && msg.mediaUrl && (
                    <img src={msg.mediaUrl} className="conv-view__media" alt="" />
                  )}
                  {msg.type === 'Video' && msg.mediaUrl && (
                    <video
                      className="conv-view__media"
                      controls
                      playsInline
                      preload="metadata"
                    >
                      <source src={msg.mediaUrl} type="video/mp4" />
                      <source src={msg.mediaUrl} type="video/webm" />
                      <track kind="captions" />
                    </video>
                  )}
                  <span className="conv-view__time">{formatTime(msg.createdAt)}</span>
                </div>
              </div>
            )
          })}
          <div ref={bottomRef} />
        </div>
      </IonContent>

      <IonFooter className="conv-view__footer">
        {isBlocked ? (
          <div className="conv-view__blocked">
            <span>
              Vous ne pouvez plus échanger de messages avec {conversation.displayName}, cette
              personne ne fait plus partie de vos contacts.
            </span>
          </div>
        ) : (
          <>
            {uploading && (
              <div className="conv-view__upload-bar">
                <IonSpinner name="dots" />
                <span>Envoi en cours…</span>
              </div>
            )}
            {uploadError && (
              <div className="conv-view__upload-bar conv-view__upload-bar--error">
                <span>Échec de l'envoi. Réessayez.</span>
              </div>
            )}
            <div className="conv-view__input-row">
              <IonButton
                fill="clear"
                className="conv-view__attach-btn"
                onClick={() => setShowAttach(true)}
                disabled={uploading}
              >
                <IonIcon icon={attachOutline} />
              </IonButton>

              <IonInput
                className="conv-view__input"
                value={text}
                placeholder="Message..."
                onIonInput={(e) => setText(e.detail.value ?? '')}
                onKeyDown={handleKeyDown}
                disabled={uploading}
              />

              <IonButton
                fill="clear"
                className="conv-view__send-btn"
                onClick={handleSend}
                disabled={!text.trim() || uploading}
              >
                <IonIcon icon={sendOutline} />
              </IonButton>
            </div>

            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={onFileChange}
            />
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              style={{ display: 'none' }}
              onChange={onFileChange}
            />
          </>
        )}
      </IonFooter>

      <IonActionSheet
        isOpen={showAttach}
        onDidDismiss={() => setShowAttach(false)}
        buttons={[
          {
            text: 'Appareil photo',
            icon: cameraOutline,
            handler: () => setShowCamera(true),
          },
          {
            text: 'Photo depuis galerie',
            icon: imageOutline,
            handler: () => imageInputRef.current?.click(),
          },
          {
            text: 'Vidéo depuis galerie',
            icon: videocamOutline,
            handler: () => videoInputRef.current?.click(),
          },
          {
            text: 'Annuler',
            icon: closeOutline,
            role: 'cancel',
          },
        ]}
      />

      <IonModal isOpen={showCamera} onDidDismiss={() => setShowCamera(false)}>
        <IonContent fullscreen>
          <CameraCapture
            onClose={() => setShowCamera(false)}
            onCapture={handleCameraCapture}
          />
        </IonContent>
      </IonModal>

      {conversation.isGroup && (
        <GroupSettingsModal
          isOpen={showGroupSettings}
          onClose={() => setShowGroupSettings(false)}
          conversation={conversation}
        />
      )}
    </IonPage>
  )
}

export default ConversationView
