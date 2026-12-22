import { useState } from "react"
import { toast } from "sonner"

import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"
import { DirectionProvider } from "@/registry/bases/base/ui/direction"
import { Input } from "@/registry/bases/base/ui/input"
import { Toaster } from "@/registry/bases/base/ui/sonner"

export function DirectionDemo() {
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr")
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">Reading Direction</span>
        <div className="flex gap-1">
          <Button size="sm" variant={dir === "ltr" ? "default" : "outline"} onClick={() => setDir("ltr")}>
            Left to Right
          </Button>
          <Button size="sm" variant={dir === "rtl" ? "default" : "outline"} onClick={() => setDir("rtl")}>
            Right to Left
          </Button>
        </div>
      </div>
      <DirectionProvider direction={dir}>
        <div
          dir={dir}
          className="border-border bg-card flex flex-col gap-3 rounded-[var(--ui-radius-panel)] border p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold">
              {dir === "ltr" ? "Workspace Settings" : "إعدادات مساحة العمل"}
            </span>
            <Badge variant="secondary">{dir.toUpperCase()}</Badge>
          </div>
          <p className="text-muted-foreground text-xs leading-relaxed">
            {dir === "ltr"
              ? "Text flow, input alignment, and control spacing automatically mirror when direction changes."
              : "يتدفق النص ومحاذاة الإدخال وتباعد عناصر التحكم تلقائيًا عند تغيير اتجاه القراءة."}
          </p>
          <div className="flex gap-2">
            <Input
              placeholder={dir === "ltr" ? "Enter project title" : "أدخل عنوان المشروع"}
              className="h-8 text-xs"
            />
            <Button size="sm">{dir === "ltr" ? "Save" : "حفظ"}</Button>
          </div>
        </div>
      </DirectionProvider>
    </div>
  )
}

export function SonnerDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Toaster position="bottom-right" />
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          toast("Event has been created", {
            description: "Scheduled for tomorrow at 9:00 AM",
            action: { label: "Undo", onClick: () => undefined },
          })
        }
      >
        Default Toast
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => toast.success("Changes saved successfully")}
      >
        Success
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => toast.info("A new theme preset is ready")}
      >
        Info
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => toast.warning("Storage quota is approaching 90%")}
      >
        Warning
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => toast.error("Could not sync workspace configuration")}
      >
        Error
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          toast.promise(new Promise((resolve) => setTimeout(resolve, 1200)), {
            loading: "Publishing design tokens...",
            success: "Design tokens published",
            error: "Publish failed",
          })
        }
      >
        Promise
      </Button>
    </div>
  )
}
