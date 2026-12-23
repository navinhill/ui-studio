import { useState } from "react"
import {
  Activity,
  Archive,
  ArrowLeft,
  ArrowRight,
  Bell,
  Bookmark,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Copy,
  CreditCard,
  Download,
  Edit3,
  FileText,
  Filter,
  Folder,
  Globe,
  Grid,
  Heart,
  Home,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  Link2,
  Lock,
  Mail,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Play,
  Plus,
  Search,
  Send,
  Settings,
  Share2,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Upload,
  User,
  Users,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react"

import { Popover, PopoverContent, PopoverTrigger } from "@/registry/bases/base/ui/popover"
import { Input } from "@/registry/bases/base/ui/input"
import { Button } from "@/registry/bases/base/ui/button"

export const BUILDER_ICONS: Record<string, LucideIcon> = {
  home: Home,
  search: Search,
  heart: Heart,
  star: Star,
  settings: Settings,
  inbox: Inbox,
  archive: Archive,
  menu: Menu,
  bell: Bell,
  plus: Plus,
  check: Check,
  x: X,
  "share-2": Share2,
  "arrow-left": ArrowLeft,
  "arrow-right": ArrowRight,
  "chevron-right": ChevronRight,
  "chevron-down": ChevronDown,
  "more-horizontal": MoreHorizontal,
  pencil: Pencil,
  edit: Edit3,
  trash: Trash2,
  copy: Copy,
  download: Download,
  upload: Upload,
  send: Send,
  user: User,
  users: Users,
  mail: Mail,
  message: MessageSquare,
  compass: Compass,
  bookmark: Bookmark,
  calendar: Calendar,
  folder: Folder,
  file: FileText,
  image: ImageIcon,
  grid: Grid,
  layers: Layers,
  dashboard: LayoutDashboard,
  sparkles: Sparkles,
  zap: Zap,
  activity: Activity,
  sliders: SlidersHorizontal,
  filter: Filter,
  link: Link2,
  globe: Globe,
  lock: Lock,
  shield: Shield,
  card: CreditCard,
  play: Play,
}

export const BUILDER_ICON_NAMES = Object.keys(BUILDER_ICONS)

export function BuilderIcon({
  name,
  className = "size-4",
}: {
  name?: string | null
  className?: string
}) {
  if (!name) return null
  const IconComp = BUILDER_ICONS[name] ?? BUILDER_ICONS[name.toLowerCase()]
  if (!IconComp) return null
  return <IconComp className={className} />
}

export function IconPickerField({
  value,
  onChange,
  compact = false,
}: {
  value: string
  onChange: (next: string) => void
  compact?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")

  const matches = query.trim()
    ? BUILDER_ICON_NAMES.filter((k) => k.includes(query.trim().toLowerCase()))
    : BUILDER_ICON_NAMES

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size={compact ? "icon" : "sm"}
            className={compact ? "size-8 shrink-0" : "h-8 w-full justify-between px-2.5 text-xs font-normal"}
            title={value ? `Icon: ${value}` : "Pick icon"}
          />
        }
      >
        {compact ? (
          value ? <BuilderIcon name={value} className="size-3.5" /> : <Plus className="text-muted-foreground size-3.5" />
        ) : (
          <>
            <span className="flex items-center gap-2 truncate">
              {value ? <BuilderIcon name={value} className="size-3.5 shrink-0" /> : null}
              <span className={value ? "" : "text-muted-foreground"}>{value || "None"}</span>
            </span>
            <ChevronDown className="text-muted-foreground size-3.5 shrink-0" />
          </>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-2">
        <div className="mb-2 flex items-center gap-1.5">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search icons..."
            className="h-7 text-xs"
          />
          {value ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-7 px-2 text-[11px]"
              onClick={() => {
                onChange("")
                setOpen(false)
              }}
            >
              Clear
            </Button>
          ) : null}
        </div>
        <div className="grid max-h-48 grid-cols-6 gap-1 overflow-y-auto">
          {matches.map((name) => (
            <button
              key={name}
              type="button"
              title={name}
              onClick={() => {
                onChange(name)
                setOpen(false)
              }}
              className={
                "inline-flex size-8 items-center justify-center rounded-[var(--ui-radius-control)] transition-colors " +
                (value === name
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground/80 hover:bg-muted")
              }
            >
              <BuilderIcon name={name} className="size-4" />
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
