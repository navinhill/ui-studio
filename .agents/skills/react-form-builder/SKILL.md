---
name: react-form-builder
description: Build framework-agnostic, accessible, type-safe React forms in ui-studio using react-hook-form, Zod, Base UI Field primitives, and ui-studio form hooks (useZodForm, useAsyncSubmit, useFormPersist, useMultiStepForm, useUnsavedChanges). Use when creating or modifying forms in apps/studio or exported form blocks.
---

# React Form Builder (`ui-studio`)

Build framework-agnostic, accessible React forms aligned with `ui-studio`'s Base UI + `react-hook-form` + Zod architecture (no Next.js Server Action or `next-safe-action` coupling).

## Canonical Stack & Primitives

- **Schema & validation:** `zod` + `@hookform/resolvers/zod`
- **Form state:** `react-hook-form` (`Controller`, `useFieldArray`) wrapped by `apps/studio/src/showcase/forms/hooks.ts`:
  - `useZodForm(schema, options)` — pre-wired `zodResolver` without redundant generics
  - `useAsyncSubmit(handler)` — predictable `idle | submitting | success | error` state + error capture
  - `useFormPersist(form, key, { exclude })` — debounced draft persistence to `localStorage` (always exclude secrets/passwords)
  - `useMultiStepForm(steps, form)` — step-scoped validation via `form.trigger(step.fields)`
  - `useUnsavedChanges(isDirty)` — `beforeunload` guard while dirty
- **UI Primitives:** Base UI / shadcn `Field` family (`@/registry/bases/base/ui/field`): `Field`, `FieldGroup`, `FieldLabel`, `FieldDescription`, `FieldError`, `FieldSet`, `FieldLegend`, `FieldContent`, `FieldTitle`, plus `Input`, `Textarea`, `Select`, `Checkbox`, `RadioGroup`, `Switch`, `Button`.
- **Feedback:** `sonner` (`toast`) and inline `FieldError` / `Alert` messages.

## Standard Pattern

```tsx
import { Controller } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/registry/bases/base/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/registry/bases/base/ui/field"
import { Input } from "@/registry/bases/base/ui/input"
import { useAsyncSubmit, useZodForm } from "@/showcase/forms/hooks"

const profileSchema = z.object({
  displayName: z.string().trim().min(2, "Enter at least 2 characters."),
  email: z.string().trim().email("Enter a valid email address."),
})

export function ProfileForm({ onSave }: { onSave: (values: z.output<typeof profileSchema>) => Promise<void> }) {
  const form = useZodForm(profileSchema, {
    mode: "onTouched",
    defaultValues: { displayName: "", email: "" },
  })
  const { isSubmitting, error, submit } = useAsyncSubmit(onSave)

  return (
    <form onSubmit={form.handleSubmit(submit)} noValidate>
      <FieldGroup>
        <Controller
          name="displayName"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Display Name</FieldLabel>
              <Input {...field} id={field.name} aria-invalid={fieldState.invalid} />
              <FieldDescription>Shown across your workspace.</FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save changes"}
        </Button>
      </FieldGroup>
    </form>
  )
}
```

## Rules

1. **Keep forms transport-agnostic.** Pass `onSubmit` / `onSave` callbacks or inject a service adapter — never hardcode Next.js Server Actions or backend SDK calls inside reusable form components.
2. **Always bind accessibility attributes.** Pair `FieldLabel htmlFor` with input `id`, set `data-invalid={fieldState.invalid}` on `Field` and `aria-invalid={fieldState.invalid}` on the control, and render `FieldError` for validation messages.
3. **Never persist secrets.** When using `useFormPersist`, pass `exclude: ["password", ...]` for any credential or token field.
4. **Use semantic theme tokens.** Let Base UI primitives inherit `--ui-radius-control`, `--border`, `--ring`, and `--destructive` automatically.
5. **Handle all states cleanly.** Disable submit controls while `isSubmitting`, surface submission errors via `role="alert"` or `toast.error`, and clear drafts on success.
