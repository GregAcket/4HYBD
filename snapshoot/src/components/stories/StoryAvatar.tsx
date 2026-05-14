import { IonAvatar } from '@ionic/react'

interface StoryAvatarProps {
  avatarUrl: string | null | undefined
  className?: string
  style?: React.CSSProperties
}

const StoryAvatar: React.FC<StoryAvatarProps> = ({ avatarUrl, className, style }) => (
  <IonAvatar className={className} style={style}>
    {avatarUrl
      ? <img src={avatarUrl} alt="profile_picture" />
      : <div style={{ width: '100%', height: '100%', borderRadius: '50%', background:'#c5c5c5' }} />
    }
  </IonAvatar>
)

export default StoryAvatar
