import { useEffect, useState } from "react"

/**
 * Increments whenever ui-studio's live `<style id="ui-studio-theme">` or the
 * `dark` class on `<html>` changes, so canvas/DOM widgets that must resolve
 * CSS custom properties in JavaScript (terminal palettes, ECharts/TanStack
 * charts) re-sync immediately when presets or workbench controls change.
 */
export function useThemeRevision(): number {
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    if (typeof document === "undefined" || typeof MutationObserver === "undefined") return
    let raf = 0
    const bump = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setRevision((count) => count + 1))
    }

    const htmlObserver = new MutationObserver(bump)
    htmlObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })

    const styleObserver = new MutationObserver(bump)
    const attachStyle = () => {
      const styleEl = document.getElementById("ui-studio-theme")
      if (styleEl) styleObserver.observe(styleEl, { childList: true, characterData: true, subtree: true })
    }
    attachStyle()

    const headObserver = new MutationObserver(() => {
      attachStyle()
      bump()
    })
    headObserver.observe(document.head, { childList: true })

    return () => {
      cancelAnimationFrame(raf)
      htmlObserver.disconnect()
      styleObserver.disconnect()
      headObserver.disconnect()
    }
  }, [])

  return revision
}
