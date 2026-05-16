import { useEffect, useRef } from 'react'
import { IonIcon } from '@ionic/react'
import { playCircle } from 'ionicons/icons'

type Props = {
  src: string
  className?: string
  showPlayIcon?: boolean
}

const VideoThumbnail: React.FC<Props> = ({ src, className, showPlayIcon = false }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const seekToFirstFrame = () => {
      const target = Math.min(0.1, (video.duration || 1) / 2)
      try {
        video.currentTime = target
      } catch {
        /* ignore */
      }
    }

    if (video.readyState >= 1) {
      seekToFirstFrame()
    } else {
      video.addEventListener('loadedmetadata', seekToFirstFrame, { once: true })
      return () => video.removeEventListener('loadedmetadata', seekToFirstFrame)
    }
  }, [src])

  return (
    <div
      className={`video-thumbnail ${className ?? ''}`}
      style={{ position: 'relative', width: '100%', height: '100%' }}
    >
      <video
        ref={videoRef}
        src={`${src}#t=0.1`}
        muted
        playsInline
        preload="metadata"
        disablePictureInPicture
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          background: '#000',
        }}
      />
      {showPlayIcon && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <IonIcon
            icon={playCircle}
            style={{
              fontSize: '44px',
              color: 'rgba(255, 255, 255, 0.85)',
              filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.5))',
            }}
          />
        </div>
      )}
    </div>
  )
}

export default VideoThumbnail
