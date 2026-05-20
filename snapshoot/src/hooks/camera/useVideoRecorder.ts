import { useCallback, useEffect, useRef, useState } from 'react'
import type { CapturedMedia } from '@/store/useStoryCreationStore'

export const MAX_VIDEO_MS = 30_000

const MIME_CANDIDATES = [
  'video/mp4',
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
]

const pickMime = (): string => {
  for (const c of MIME_CANDIDATES) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c)) return c
  }
  return ''
}

interface UseVideoRecorderOptions {
  streamRef: React.RefObject<MediaStream | null>
  onCapture: (media: CapturedMedia) => void
  onError: (message: string) => void
}

export interface VideoRecorder {
  isRecording: boolean
  /** 0 → 1 progress towards MAX_VIDEO_MS. */
  recordProgress: number
  startRecording: () => void
  stopRecording: () => void
}

/**
 * Drives MediaRecorder for video capture: codec negotiation, the 30s auto-stop
 * timer and the progress ticker. Emits the recording as a blob on stop.
 */
const useVideoRecorder = ({ streamRef, onCapture, onError }: UseVideoRecorderOptions): VideoRecorder => {
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const recordTimerRef = useRef<ReturnType<typeof globalThis.setTimeout> | null>(null)
  const recordStartRef = useRef<number>(0)
  const progressFrameRef = useRef<number | null>(null)

  const [isRecording, setIsRecording] = useState(false)
  const [recordProgress, setRecordProgress] = useState(0)

  const clearTimers = useCallback(() => {
    if (recordTimerRef.current) {
      globalThis.clearTimeout(recordTimerRef.current)
      recordTimerRef.current = null
    }
    if (progressFrameRef.current) {
      cancelAnimationFrame(progressFrameRef.current)
      progressFrameRef.current = null
    }
  }, [])

  const stopRecording = useCallback(() => {
    if (!recorderRef.current || !isRecording) return
    clearTimers()
    try { recorderRef.current.stop() } catch { /* ignore */ }
    setIsRecording(false)
    setRecordProgress(0)
  }, [isRecording, clearTimers])

  const startProgressTicker = useCallback(() => {
    const tick = () => {
      const elapsed = Date.now() - recordStartRef.current
      setRecordProgress(Math.min(1, elapsed / MAX_VIDEO_MS))
      if (elapsed < MAX_VIDEO_MS) {
        progressFrameRef.current = requestAnimationFrame(tick)
      }
    }
    progressFrameRef.current = requestAnimationFrame(tick)
  }, [])

  const startRecording = useCallback(() => {
    if (!streamRef.current || isRecording) return
    const mimeType = pickMime()
    try {
      const recorder = mimeType
        ? new MediaRecorder(streamRef.current, { mimeType })
        : new MediaRecorder(streamRef.current)
      chunksRef.current = []
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data)
      }
      recorder.onstop = () => {
        const type = recorder.mimeType || 'video/webm'
        const blob = new Blob(chunksRef.current, { type })
        onCapture({
          webPath: URL.createObjectURL(blob),
          blob,
          mimeType: type,
        })
      }
      recorder.start()
      recorderRef.current = recorder
      recordStartRef.current = Date.now()
      setIsRecording(true)
      startProgressTicker()
      recordTimerRef.current = globalThis.setTimeout(() => stopRecording(), MAX_VIDEO_MS)
    } catch (e) {
      onError(e instanceof Error ? e.message : 'Enregistrement impossible')
    }
  }, [streamRef, isRecording, onCapture, onError, startProgressTicker, stopRecording])

  useEffect(() => clearTimers, [clearTimers])

  return { isRecording, recordProgress, startRecording, stopRecording }
}

export default useVideoRecorder
