import { useCallback, useEffect, useRef, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  useForm,
  type DefaultValues,
  type FieldValues,
  type Path,
  type UseFormProps,
  type UseFormReturn,
} from "react-hook-form"
import type { z } from "zod"

/**
 * Type-safe React Hook Form wrapper pre-wired with Zod schema validation.
 * Zero framework or router assumptions — works anywhere React runs.
 */
export function useZodForm<TSchema extends z.ZodType<FieldValues, FieldValues>>(
  schema: TSchema,
  options?: Omit<UseFormProps<z.input<TSchema>, unknown, z.output<TSchema>>, "resolver">,
): UseFormReturn<z.input<TSchema>, unknown, z.output<TSchema>> {
  return useForm<z.input<TSchema>, unknown, z.output<TSchema>>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema as any),
    ...options,
  })
}

export interface UseFormPersistOptions<TValues extends FieldValues> {
  storage?: Storage | null
  debounceMs?: number
  exclude?: ReadonlyArray<keyof TValues>
}

/**
 * Persists form draft state to Web Storage (defaults to localStorage) with
 * debounced writes and restores any saved draft on mount.
 */
export function useFormPersist<TValues extends FieldValues>(
  form: UseFormReturn<TValues, unknown, unknown>,
  storageKey: string,
  options: UseFormPersistOptions<TValues> = {},
) {
  const { debounceMs = 250, exclude = [] } = options
  const storage = options.storage ?? (typeof window !== "undefined" ? window.localStorage : null)
  const [hasDraft, setHasDraft] = useState(false)
  const excludeRef = useRef(exclude)
  excludeRef.current = exclude

  useEffect(() => {
    if (!storage) return
    try {
      const raw = storage.getItem(storageKey)
      if (!raw) return
      const parsed = JSON.parse(raw) as Partial<TValues>
      if (parsed && typeof parsed === "object") {
        form.reset({ ...form.getValues(), ...parsed } as DefaultValues<TValues>)
        setHasDraft(true)
      }
    } catch {
      // Ignore malformed draft payloads.
    }
    // Only hydrate once per storageKey.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey])

  useEffect(() => {
    if (!storage) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const subscription = form.watch((values) => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => {
        try {
          const filtered: Record<string, unknown> = {}
          for (const [key, value] of Object.entries(values as Record<string, unknown>)) {
            if (!excludeRef.current.includes(key as keyof TValues)) filtered[key] = value
          }
          storage.setItem(storageKey, JSON.stringify(filtered))
          setHasDraft(true)
        } catch {
          // Ignore storage quota errors.
        }
      }, debounceMs)
    })
    return () => {
      if (timer) clearTimeout(timer)
      subscription.unsubscribe()
    }
  }, [form, storage, storageKey, debounceMs])

  const clearDraft = useCallback(() => {
    try {
      storage?.removeItem(storageKey)
    } catch {
      // Ignore storage errors.
    }
    setHasDraft(false)
  }, [storage, storageKey])

  return { hasDraft, clearDraft }
}

/**
 * Prompts the browser before navigating away while a form has unsaved edits.
 */
export function useUnsavedChanges(isDirty: boolean, enabled = true) {
  useEffect(() => {
    if (!enabled || !isDirty || typeof window === "undefined") return
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ""
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [isDirty, enabled])
}

export interface StepDefinition<TValues extends FieldValues> {
  id: string
  title: string
  description?: string
  fields: ReadonlyArray<Path<TValues>>
}

/**
 * Multi-step wizard controller that validates only the current step's fields
 * before advancing, while allowing free backward navigation.
 */
export function useMultiStepForm<TValues extends FieldValues>(
  steps: ReadonlyArray<StepDefinition<TValues>>,
  form: UseFormReturn<TValues, unknown, unknown>,
) {
  const [index, setIndex] = useState(0)
  const step = steps[index] ?? steps[0]!
  const total = steps.length

  const next = useCallback(async () => {
    const valid = step.fields.length ? await form.trigger([...step.fields]) : true
    if (!valid) return false
    setIndex((current) => Math.min(total - 1, current + 1))
    return true
  }, [form, step.fields, total])

  const back = useCallback(() => {
    setIndex((current) => Math.max(0, current - 1))
  }, [])

  const goTo = useCallback((target: number) => {
    setIndex(Math.max(0, Math.min(total - 1, target)))
  }, [total])

  const resetSteps = useCallback(() => setIndex(0), [])

  return {
    step,
    index,
    total,
    isFirst: index === 0,
    isLast: index === total - 1,
    progress: total > 1 ? Math.round(((index + 1) / total) * 100) : 100,
    next,
    back,
    goTo,
    resetSteps,
  }
}

export type SubmitStatus = "idle" | "submitting" | "success" | "error"

/**
 * Wraps an async submit callback with predictable status, error capture,
 * and last-submitted payload tracking.
 */
export function useAsyncSubmit<TValues, TResult = void>(
  handler: (values: TValues) => Promise<TResult>,
) {
  const [status, setStatus] = useState<SubmitStatus>("idle")
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<TResult | null>(null)
  const [submittedValues, setSubmittedValues] = useState<TValues | null>(null)

  const submit = useCallback(
    async (values: TValues) => {
      setStatus("submitting")
      setError(null)
      try {
        const res = await handler(values)
        setResult(res)
        setSubmittedValues(values)
        setStatus("success")
        return res
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err))
        setStatus("error")
        return undefined
      }
    },
    [handler],
  )

  const resetStatus = useCallback(() => {
    setStatus("idle")
    setError(null)
    setResult(null)
    setSubmittedValues(null)
  }, [])

  return {
    status,
    isSubmitting: status === "submitting",
    isSuccess: status === "success",
    isError: status === "error",
    error,
    result,
    submittedValues,
    submit,
    resetStatus,
  }
}
