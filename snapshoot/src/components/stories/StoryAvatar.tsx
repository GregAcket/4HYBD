import { IonAvatar } from '@ionic/react'

interface StoryAvatarProps {
  avatarUrl: string | null | undefined
  className?: string
  style?: React.CSSProperties
}

const StoryAvatar: React.FC<StoryAvatarProps> = ({ avatarUrl, className, style }) => (
  <IonAvatar className={className} style={style}>
    {avatarUrl
      ? <img src={avatarUrl} alt="" />
      : <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }} />
    }
  </IonAvatar>
)

export default StoryAvatar
