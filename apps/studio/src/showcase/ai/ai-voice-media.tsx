import { useEffect, useState } from "react"
import { Image as ImageIcon, Mic, MicOff, Pause, Play, Sparkles, Volume2 } from "lucide-react"

import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/bases/base/ui/select"

// 1. Model Selector, Voice Selector, Mic Selector & Speech Input
export function AiVoiceSelectorsDemo() {
  const [model, setModel] = useState("gemini-2.5-pro")
  const [voice, setVoice] = useState("nova")
  const [mic, setMic] = useState("studio-usb")
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (!recording) return
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [recording])

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="flex flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline" className="w-fit">ModelSelector · VoiceSelector · MicSelector</Badge>

        <div className="grid gap-2.5">
          <div className="grid gap-1">
            <label className="text-[11px] font-medium text-muted-foreground">Model</label>
            <Select value={model} onValueChange={(v) => v && setModel(v)}>
              <SelectTrigger className="h-8 w-full text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gemini-2.5-pro">Gemini 2.5 Pro · 2M context</SelectItem>
                <SelectItem value="claude-4-sonnet">Claude 4 Sonnet · Reasoning</SelectItem>
                <SelectItem value="gpt-5-mini">GPT-5 Mini · Fast tool calls</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="grid gap-1">
              <label className="text-[11px] font-medium text-muted-foreground">Voice</label>
              <Select value={voice} onValueChange={(v) => v && setVoice(v)}>
                <SelectTrigger className="h-8 w-full text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="nova">Nova · Warm</SelectItem>
                  <SelectItem value="alloy">Alloy · Neutral</SelectItem>
                  <SelectItem value="echo">Echo · Crisp</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1">
              <label className="text-[11px] font-medium text-muted-foreground">Microphone</label>
              <Select value={mic} onValueChange={(v) => v && setMic(v)}>
                <SelectTrigger className="h-8 w-full text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="studio-usb">Studio USB Mic</SelectItem>
                  <SelectItem value="macbook-array">Built-in Array</SelectItem>
                  <SelectItem value="airpods">Wireless Headset</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Speech Input + Live Transcription */}
      <div className="flex flex-col justify-between gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <Badge variant="outline">SpeechInput · Transcription</Badge>
          <span className="font-mono text-xs text-muted-foreground">
            {recording ? `00:${String(seconds).padStart(2, "0")}` : "Standby"}
          </span>
        </div>

        <div className="flex items-center gap-3 rounded-[var(--ui-radius-control)] border border-border bg-background p-3">
          <Button
            size="sm"
            variant={recording ? "destructive" : "default"}
            className="size-10 shrink-0 rounded-full p-0"
            onClick={() => {
              setRecording((r) => !r)
              if (recording) setSeconds(0)
            }}
            aria-label={recording ? "Stop recording" : "Start recording"}
          >
            {recording ? <MicOff className="size-4" /> : <Mic className="size-4" />}
          </Button>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex h-6 items-end gap-1">
              {Array.from({ length: 18 }, (_, i) => (
                <span
                  key={i}
                  className="w-1 flex-1 rounded-full bg-primary transition-all duration-200"
                  style={{
                    height: recording ? `${25 + ((i * 19 + seconds * 23) % 75)}%` : "20%",
                    opacity: recording ? 0.9 : 0.3,
                  }}
                />
              ))}
            </div>
            <p className="text-muted-foreground truncate text-[11px]">
              {recording ? '"Update the charts sidebar to group by vendor and chart type..."' : "Click microphone to capture live speech"}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

// 2. Audio Player & Generated Image Card
export function AiAudioGeneratedImageDemo() {
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(34)
  const [seed, setSeed] = useState(1)

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setProgress((p) => (p >= 100 ? 0 : p + 3)), 350)
    return () => window.clearInterval(id)
  }, [playing])

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Audio Player */}
      <div className="flex flex-col justify-between gap-4 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <Badge variant="outline">AudioPlayer</Badge>
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Volume2 className="size-3.5" /> 1.0×
          </span>
        </div>
        <div className="flex items-center gap-3 rounded-[var(--ui-radius-control)] border border-border bg-background p-3">
          <Button size="sm" className="size-9 shrink-0 rounded-full p-0" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </Button>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="truncate">voice-briefing-nh.mp3</span>
              <span className="font-mono text-[10px] text-muted-foreground">{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Generated Image */}
      <div className="flex flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <Badge variant="outline">GeneratedImage</Badge>
          <Button size="icon-xs" variant="outline" aria-label="Regenerate" title="Regenerate" onClick={() => setSeed((s) => s + 1)}>
            <Sparkles className="size-3.5" />
          </Button>
        </div>
        <div
          className="relative flex h-32 items-end justify-between overflow-hidden rounded-[var(--ui-radius-control)] border border-border p-3"
          style={{
            background: `linear-gradient(${120 + seed * 35}deg, color-mix(in oklab, var(--chart-1) 55%, var(--background)), color-mix(in oklab, var(--chart-3) 50%, var(--background)))`,
          }}
        >
          <span className="inline-flex items-center gap-1.5 rounded-[var(--ui-radius-control)] bg-background/80 px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm">
            <ImageIcon className="size-3 text-primary" /> Editorial glass architecture · seed #{seed * 104}
          </span>
          <Badge variant="secondary" className="font-mono text-[10px]">1024×1024</Badge>
        </div>
      </div>
    </div>
  )
}
