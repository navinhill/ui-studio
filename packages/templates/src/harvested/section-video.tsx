"use client"

/**
 * SectionVideo — cover-fitted video player with play/pause overlay and poster fallback
 * harvested from Framer archive `Dentao [juC8RFNbRtoXGuTMdS5B]/code/Video/SectionVideo.tsx`.
 * Adapted to ui-studio semantic OKLCH tokens and accessible controls.
 */
import * as React from "react"

export interface SectionVideoProps {
  videoSrc?: string
  posterSrc?: string
  posterAlt?: string
  inset?: number
  aspectClass?: string
  className?: string
}

export function SectionVideo({
  videoSrc,
  posterSrc,
  posterAlt = "",
  inset = 20,
  aspectClass = "aspect-video",
  className = "",
}: SectionVideoProps) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null)
  const [playing, setPlaying] = React.useState(false)
  const [error, setError] = React.useState(false)

  React.useEffect(() => {
    setPlaying(false)
    setError(false)
  }, [videoSrc])

  const toggle = async () => {
    const el = videoRef.current
    if (!el || !videoSrc) return
    if (!el.paused) {
      el.pause()
      return
    }
    try {
      setError(false)
      await el.play()
    } catch {
      setError(true)
    }
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card text-card-foreground ${aspectClass} ${className}`}
    >
      {videoSrc ? (
        <video
          key={videoSrc}
          ref={videoRef}
          src={videoSrc}
          poster={posterSrc}
          preload="metadata"
          playsInline
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onError={() => {
            setError(true)
            setPlaying(false)
          }}
          className="block size-full object-cover"
        />
      ) : null}

      {!videoSrc && posterSrc ? (
        <img src={posterSrc} alt={posterAlt} loading="lazy" decoding="async" className="block size-full object-cover" />
      ) : null}

      {(!videoSrc || error) ? (
        <div
          role="status"
          className="absolute inset-0 flex items-center justify-center bg-background/60 p-6 text-center text-sm font-medium text-foreground backdrop-blur-xs"
        >
          {error ? "Video could not play" : "Supply a video source to enable playback"}
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => void toggle()}
        disabled={!videoSrc}
        aria-label={playing ? "Pause video" : "Play video"}
        title={playing ? "Pause video" : "Play video"}
        style={{ right: inset, bottom: inset }}
        className="absolute flex size-12 items-center justify-center rounded-full border border-border bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 active:scale-95 disabled:cursor-default disabled:opacity-50"
      >
        <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" fill="currentColor">
          {playing ? <path d="M5 4h4v12H5zM11 4h4v12h-4z" /> : <path d="M7 3.5 16 10l-9 6.5z" />}
        </svg>
      </button>
    </div>
  )
}
