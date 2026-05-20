import { Redirect, useHistory, useParams } from 'react-router-dom'
import { IonContent, IonPage, IonSpinner } from '@ionic/react'
import useConversations from '@/hooks/messaging/useConversations'
import ConversationView from '@/components/messaging/ConversationView'
import { MESSAGES_PATH } from '@/lib/constants/routes.constants'

const ConversationPage: React.FC = () => {
  const history = useHistory()
  const { conversationId } = useParams<{ conversationId: string }>()
  const { data: conversations = [], isLoading } = useConversations()

  const conversation = conversations.find((c) => c.id === conversationId)

  if (conversation) {
    return (
      <ConversationView
        conversation={conversation}
        onBack={() => history.push(MESSAGES_PATH)}
      />
    )
  }

  if (isLoading) {
    return (
      <IonPage>
        <IonContent>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100%',
            }}
          >
            <IonSpinner name="crescent" />
          </div>
        </IonContent>
      </IonPage>
    )
  }

  return <Redirect to={MESSAGES_PATH} />
}

export default ConversationPage
