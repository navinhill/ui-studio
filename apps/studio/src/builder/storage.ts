import type { ThemeParams } from "@navin_hill/ui-studio-theme"
import {
  createPresetDocument,
  parseDocumentJson,
  type StudioDocument,
} from "@navin_hill/ui-studio-builder"

const STORAGE_PREFIX = "ui-studio-builder-v1:"

export function loadBuilderDocument(slotKey: string, fallbackPresetId: string, theme: ThemeParams): StudioDocument {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + slotKey)
    if (raw) {
      const parsed = parseDocumentJson(raw)
      if (parsed.ok) return { ...parsed.doc, theme: structuredClone(theme) }
    }
  } catch {
    // Ignore corrupted storage entries and fall back to preset.
  }
  return createPresetDocument(fallbackPresetId, theme)
}

export function saveBuilderDocument(slotKey: string, doc: StudioDocument) {
  try {
    localStorage.setItem(STORAGE_PREFIX + slotKey, JSON.stringify(doc))
  } catch {
    // Ignore storage quota errors.
  }
}

export function clearBuilderDocument(slotKey: string) {
  try {
    localStorage.removeItem(STORAGE_PREFIX + slotKey)
  } catch {
    // Ignore storage errors.
  }
}
