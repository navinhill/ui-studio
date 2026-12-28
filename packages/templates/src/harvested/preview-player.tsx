"use client"

/**
 * PreviewPlayer — audio preview player harvested from Framer archive `Listening Room [Nn4nC9qQiNx8uFWrO1LB]/code/PreviewPlayer.tsx` (Ali Musa®).
 * Adapted to ui-studio semantic OKLCH tokens, accessible controls, simulated fallback when no audio URL is supplied, and `prefers-reduced-motion`.
 */
import * as React from "react"
import { useReducedMotion } from "motion/react"

export interface PreviewTrack {
  id: string
  title: string
  artist: string
  durationLabel?: string
  durationSec?: number
  audioUrl?: string
  coverSrc?: string
}

export interface PreviewPlayerProps {
  track: PreviewTrack
  className?: string
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${m}:${String(r).padStart(2, "0")}`
}

export function PreviewPlayer({ track, className = "" }: PreviewPlayerProps) {
  const reduce = useReducedMotion()
  const audioRef = React.useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = React.useState(false)
  const [elapsed, setElapsed] = React.useState(0)
  const totalSec = track.durationSec ?? 30

  React.useEffect(() => {
    setPlaying(false)
    setElapsed(0)
    audioRef.current?.pause()
  }, [track.id])

  React.useEffect(() => {
    if (!playing || track.audioUrl) return
    const timer = window.setInterval(() => {
      setElapsed((prev) => (prev + 0.5 >= totalSec ? 0 : prev + 0.5))
    }, 500)
    return () => window.clearInterval(timer)
  }, [playing, track.audioUrl, totalSec])

  const toggle = () => {
    if (track.audioUrl && audioRef.current) {
      if (playing) {
        audioRef.current.pause()
        setPlaying(false)
      } else {
        audioRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(true))
      }
      return
    }
    setPlaying((prev) => !prev)
  }

  const pct = Math.min(100, (elapsed / Math.max(1, totalSec)) * 100)

  return (
    <div className={`flex items-center gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-3 text-card-foreground ${className}`}>
      {track.audioUrl ? (
        <audio
          ref={audioRef}
          src={track.audioUrl}
          onTimeUpdate={(e) => setElapsed(e.currentTarget.currentTime)}
          onEnded={() => setPlaying(false)}
          preload="none"
        />
      ) : null}
      {track.coverSrc ? (
        <img src={track.coverSrc} alt={track.title} loading="lazy" decoding="async" className="size-12 shrink-0 rounded-sm object-cover" />
      ) : null}
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}
        aria-pressed={playing}
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90"
      >
        {playing ? (
          <svg viewBox="0 0 16 16" className="size-4 fill-current" aria-hidden="true">
            <rect x="3" y="2.5" width="3.5" height="11" rx="1" />
            <rect x="9.5" y="2.5" width="3.5" height="11" rx="1" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" className="size-4 translate-x-0.5 fill-current" aria-hidden="true">
            <path d="M4 2.5l9.5 5.5L4 13.5V2.5z" />
          </svg>
        )}
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate text-sm font-medium">{track.title}</p>
          <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
            {formatTime(elapsed)} / {track.durationLabel ?? formatTime(totalSec)}
          </span>
        </div>
        <p className="truncate text-xs text-muted-foreground">{track.artist}</p>
        <div
          role="progressbar"
          aria-valuenow={Math.round(pct)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Track playback progress"
          className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full rounded-full bg-highlight transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="hidden items-end gap-0.5 sm:flex" aria-hidden="true">
        {[12, 20, 15, 24, 10].map((h, i) => (
          <span
            key={i}
            className="w-1 rounded-full bg-primary/70 transition-all duration-300"
            style={{
              height: playing && !reduce ? `${Math.max(6, ((h + Math.round(elapsed * 11 + i * 7)) % 22) + 4)}px` : `${Math.round(h * 0.45)}px`,
            }}
          />
        ))}
      </div>
    </div>
  )
}
