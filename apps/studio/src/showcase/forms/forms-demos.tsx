import { useState } from "react"
import { Controller, useFieldArray } from "react-hook-form"
import { z } from "zod"
import { Check, Eye, EyeOff, Plus, RotateCcw, Trash2 } from "lucide-react"

import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/bases/base/ui/card"
import { Checkbox } from "@/registry/bases/base/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/registry/bases/base/ui/field"
import { Input } from "@/registry/bases/base/ui/input"
import { Progress } from "@/registry/bases/base/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/registry/bases/base/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/bases/base/ui/select"
import { Separator } from "@/registry/bases/base/ui/separator"
import { Switch } from "@/registry/bases/base/ui/switch"
import { Textarea } from "@/registry/bases/base/ui/textarea"

import {
  useAsyncSubmit,
  useFormPersist,
  useMultiStepForm,
  useUnsavedChanges,
  useZodForm,
  type StepDefinition,
} from "./hooks"

// ---------------------------------------------------------------------------
// 1. Production Registration Form (inspired by shadcn-forms-masterclass)
// ---------------------------------------------------------------------------

const SKILL_OPTIONS = ["TypeScript", "React", "Design Systems", "Charts", "Accessibility", "CSS"] as const

const registrationSchema = z.object({
  fullName: z.string().trim().min(3, "Full name must be at least 3 characters.").max(50, "Keep under 50 characters."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Include uppercase, lowercase, and a number."),
  role: z.string().min(1, "Select a primary role."),
  skills: z.array(z.string()).min(1, "Choose at least one focus area.").max(4, "Select up to 4 areas."),
  bio: z.string().max(240, "Bio must be 240 characters or fewer.").optional().default(""),
  contactPreference: z.enum(["email", "digest", "none"]),
  productUpdates: z.boolean().default(true),
  acceptTerms: z.boolean().refine((v) => v === true, "You must accept the terms to continue."),
})

type RegistrationValues = z.input<typeof registrationSchema>

function passwordStrength(value: string) {
  let score = 0
  if (value.length >= 8) score += 25
  if (/[a-z]/.test(value)) score += 25
  if (/[A-Z]/.test(value)) score += 25
  if (/\d/.test(value)) score += 25
  return score
}

export function RegistrationFormDemo() {
  const [showPassword, setShowPassword] = useState(false)
  const form = useZodForm(registrationSchema, {
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      role: "",
      skills: ["Design Systems"],
      bio: "",
      contactPreference: "email",
      productUpdates: true,
      acceptTerms: false,
    },
  })

  const { hasDraft, clearDraft } = useFormPersist(form, "ui-studio-demo-registration-v1", {
    exclude: ["password"],
  })
  useUnsavedChanges(form.formState.isDirty)

  const asyncSubmit = useAsyncSubmit(async (values: z.output<typeof registrationSchema>) => {
    await new Promise((resolve) => setTimeout(resolve, 350))
    clearDraft()
    return values
  })

  const passwordValue = form.watch("password") ?? ""
  const bioValue = form.watch("bio") ?? ""
  const strength = passwordStrength(passwordValue)

  const onReset = () => {
    form.reset()
    clearDraft()
    asyncSubmit.resetStatus()
  }

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>Account Registration</CardTitle>
          <CardDescription>React Hook Form + Zod v4 + Base UI primitives with auto-saved drafts.</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          {hasDraft ? <Badge variant="secondary">Draft saved</Badge> : null}
          {form.formState.isDirty ? <Badge variant="outline">Unsaved</Badge> : null}
        </div>
      </CardHeader>
      <form onSubmit={form.handleSubmit((values) => void asyncSubmit.submit(values))} noValidate>
        <CardContent className="flex flex-col gap-6">
          <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Controller
              name="fullName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="reg-fullname">Full name</FieldLabel>
                  <Input id="reg-fullname" placeholder="Ada Lovelace" aria-invalid={fieldState.invalid} {...field} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="reg-email">Email</FieldLabel>
                  <Input id="reg-email" type="email" placeholder="ada@studio.dev" aria-invalid={fieldState.invalid} {...field} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </FieldGroup>

          <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="reg-password">Password</FieldLabel>
                  <div className="relative">
                    <Input
                      id="reg-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Min 8 chars, Aa1"
                      className="pr-9"
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2"
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                  <Progress value={strength} className="mt-1 h-1.5" />
                  <FieldDescription>Never stored in draft persistence (`exclude: ["password"]`).</FieldDescription>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="role"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="reg-role">Primary role</FieldLabel>
                  <Select value={field.value} onValueChange={(v) => field.onChange(String(v ?? ""))}>
                    <SelectTrigger id="reg-role" aria-invalid={fieldState.invalid} className="w-full">
                      <SelectValue placeholder="Choose a role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="designer">Design Engineer</SelectItem>
                      <SelectItem value="frontend">Frontend Engineer</SelectItem>
                      <SelectItem value="fullstack">Full-Stack Engineer</SelectItem>
                      <SelectItem value="founder">Product Founder</SelectItem>
                    </SelectContent>
                  </Select>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </FieldGroup>

          <Controller
            name="skills"
            control={form.control}
            render={({ field, fieldState }) => {
              const selected = field.value ?? []
              const toggle = (skill: string) => {
                field.onChange(selected.includes(skill) ? selected.filter((s) => s !== skill) : [...selected, skill])
              }
              return (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Focus areas ({selected.length}/4)</FieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {SKILL_OPTIONS.map((skill) => {
                      const active = selected.includes(skill)
                      return (
                        <Button
                          key={skill}
                          type="button"
                          size="sm"
                          variant={active ? "default" : "outline"}
                          onClick={() => toggle(skill)}
                        >
                          {active ? <Check className="mr-1 size-3.5" /> : null}
                          {skill}
                        </Button>
                      )
                    })}
                  </div>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )
            }}
          />

          <Controller
            name="bio"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="reg-bio">Short bio</FieldLabel>
                  <span className="text-muted-foreground text-xs">{bioValue.length}/240</span>
                </div>
                <Textarea id="reg-bio" rows={3} placeholder="What are you building with ui-studio?" {...field} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Separator />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Controller
              name="contactPreference"
              control={form.control}
              render={({ field }) => (
                <FieldSet>
                  <FieldLegend variant="label">Notification cadence</FieldLegend>
                  <RadioGroup value={field.value} onValueChange={(v) => field.onChange(String(v) as RegistrationValues["contactPreference"])}>
                    {[
                      ["email", "Real-time email"],
                      ["digest", "Weekly digest"],
                      ["none", "Product only (silent)"],
                    ].map(([val, label]) => (
                      <Field key={val} orientation="horizontal">
                        <RadioGroupItem value={val!} id={`pref-${val}`} />
                        <FieldLabel htmlFor={`pref-${val}`} className="font-normal">
                          {label}
                        </FieldLabel>
                      </Field>
                    ))}
                  </RadioGroup>
                </FieldSet>
              )}
            />

            <FieldGroup className="flex flex-col gap-4">
              <Controller
                name="productUpdates"
                control={form.control}
                render={({ field }) => (
                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldTitle>Release notes</FieldTitle>
                      <FieldDescription>Receive changelogs for new packages and charts.</FieldDescription>
                    </FieldContent>
                    <Switch checked={Boolean(field.value)} onCheckedChange={(v) => field.onChange(Boolean(v))} />
                  </Field>
                )}
              />
              <Controller
                name="acceptTerms"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <div className="flex items-center gap-2.5">
                      <Checkbox
                        id="reg-terms"
                        checked={Boolean(field.value)}
                        onCheckedChange={(v) => field.onChange(Boolean(v))}
                        aria-invalid={fieldState.invalid}
                      />
                      <FieldLabel htmlFor="reg-terms" className="font-normal">
                        I accept the workspace terms and license
                      </FieldLabel>
                    </div>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            </FieldGroup>
          </div>

          {asyncSubmit.isSuccess && asyncSubmit.submittedValues ? (
            <pre className="bg-muted text-muted-foreground overflow-x-auto rounded-md p-3 text-xs">
              {JSON.stringify({ ...asyncSubmit.submittedValues, password: "••••••••" }, null, 2)}
            </pre>
          ) : null}
        </CardContent>
        <CardFooter className="flex flex-wrap items-center justify-between gap-3">
          <Button type="button" variant="outline" onClick={onReset}>
            <RotateCcw className="mr-1.5 size-3.5" />
            Reset
          </Button>
          <Button type="submit" disabled={asyncSubmit.isSubmitting}>
            {asyncSubmit.isSubmitting ? "Creating account..." : "Create account"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

// ---------------------------------------------------------------------------
// 2. Validation Modes Comparator (onChange / onBlur / onSubmit / onTouched)
// ---------------------------------------------------------------------------

const singleFieldSchema = z.object({
  handle: z
    .string()
    .min(5, "Must be at least 5 characters.")
    .max(20, "Must be 20 characters or fewer.")
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers, and hyphens only."),
})

function ValidationModeCard({
  mode,
  summary,
}: {
  mode: "onChange" | "onBlur" | "onSubmit" | "onTouched"
  summary: string
}) {
  const [attempts, setAttempts] = useState(0)
  const [validValue, setValidValue] = useState<string | null>(null)
  const form = useZodForm(singleFieldSchema, {
    mode,
    defaultValues: { handle: "" },
  })

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="font-mono text-sm">{mode}</CardTitle>
          <Badge variant={form.formState.errors.handle ? "destructive" : validValue ? "default" : "secondary"}>
            {form.formState.errors.handle ? "Invalid" : validValue ? "Valid" : `Submits: ${attempts}`}
          </Badge>
        </div>
        <CardDescription className="text-xs">{summary}</CardDescription>
      </CardHeader>
      <form
        onSubmit={form.handleSubmit(
          (values) => {
            setAttempts((c) => c + 1)
            setValidValue(values.handle)
          },
          () => {
            setAttempts((c) => c + 1)
            setValidValue(null)
          },
        )}
        noValidate
      >
        <CardContent className="flex flex-col gap-3">
          <Controller
            name="handle"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`mode-${mode}`}>Workspace slug</FieldLabel>
                <Input id={`mode-${mode}`} placeholder="ui-studio" aria-invalid={fieldState.invalid} {...field} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Button type="submit" size="sm" variant="outline" className="self-start">
            Validate &amp; Submit
          </Button>
        </CardContent>
      </form>
    </Card>
  )
}

export function ValidationModesDemo() {
  return (
    <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
      <ValidationModeCard mode="onChange" summary="Validates on every keystroke immediately." />
      <ValidationModeCard mode="onBlur" summary="Validates once the input loses focus." />
      <ValidationModeCard mode="onSubmit" summary="Validates only when Submit is pressed, then re-validates on change." />
      <ValidationModeCard mode="onTouched" summary="Validates on first blur, then continuously on every change." />
    </div>
  )
}

// ---------------------------------------------------------------------------
// 3. Multi-Step Validated Wizard (powered by useMultiStepForm)
// ---------------------------------------------------------------------------

const wizardSchema = z.object({
  projectName: z.string().trim().min(2, "Enter a project name."),
  packageScope: z.string().trim().regex(/^@[a-z0-9-_]+$/, "Start with @ (e.g. @navin_hill)."),
  framework: z.string().min(1, "Pick a target."),
  includeCharts: z.boolean().default(true),
  includeForms: z.boolean().default(true),
})

type WizardValues = z.input<typeof wizardSchema>

const WIZARD_STEPS: StepDefinition<WizardValues>[] = [
  { id: "identity", title: "Project Identity", description: "Name and npm scope", fields: ["projectName", "packageScope"] },
  { id: "modules", title: "Target & Modules", description: "Choose runtime & bundles", fields: ["framework", "includeCharts", "includeForms"] },
  { id: "review", title: "Review & Finish", description: "Confirm configuration", fields: [] },
]

export function MultiStepWizardDemo() {
  const form = useZodForm(wizardSchema, {
    mode: "onTouched",
    defaultValues: {
      projectName: "ui-studio",
      packageScope: "@navin_hill",
      framework: "agnostic",
      includeCharts: true,
      includeForms: true,
    },
  })
  const wizard = useMultiStepForm(WIZARD_STEPS, form)
  const submitState = useAsyncSubmit(async (values: z.output<typeof wizardSchema>) => {
    await new Promise((resolve) => setTimeout(resolve, 250))
    return values
  })
  const values = form.watch()

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle>{wizard.step.title}</CardTitle>
            <CardDescription>{wizard.step.description}</CardDescription>
          </div>
          <Badge variant="outline">
            Step {wizard.index + 1} / {wizard.total}
          </Badge>
        </div>
        <Progress value={wizard.progress} className="mt-2 h-1.5" />
      </CardHeader>
      <form onSubmit={form.handleSubmit((data) => void submitState.submit(data))} noValidate>
        <CardContent className="flex flex-col gap-4">
          {wizard.index === 0 ? (
            <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Controller
                name="projectName"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="wiz-name">Project name</FieldLabel>
                    <Input id="wiz-name" aria-invalid={fieldState.invalid} {...field} />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
              <Controller
                name="packageScope"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="wiz-scope">Package scope</FieldLabel>
                    <Input id="wiz-scope" aria-invalid={fieldState.invalid} {...field} />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            </FieldGroup>
          ) : null}

          {wizard.index === 1 ? (
            <FieldGroup className="flex flex-col gap-4">
              <Controller
                name="framework"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="wiz-target">Primary target</FieldLabel>
                    <Select value={field.value} onValueChange={(v) => field.onChange(String(v ?? ""))}>
                      <SelectTrigger id="wiz-target" className="w-full">
                        <SelectValue placeholder="Choose target" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="agnostic">Framework-Agnostic (CSS + ESM)</SelectItem>
                        <SelectItem value="react-vite">React + Vite</SelectItem>
                        <SelectItem value="nextjs">Next.js App Router</SelectItem>
                        <SelectItem value="astro">Astro / Multi-framework</SelectItem>
                      </SelectContent>
                    </Select>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
              <Controller
                name="includeCharts"
                control={form.control}
                render={({ field }) => (
                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldTitle>Charts bundle</FieldTitle>
                      <FieldDescription>Recharts, ECharts (EvilCharts), and TanStack Charts.</FieldDescription>
                    </FieldContent>
                    <Switch checked={Boolean(field.value)} onCheckedChange={(v) => field.onChange(Boolean(v))} />
                  </Field>
                )}
              />
              <Controller
                name="includeForms"
                control={form.control}
                render={({ field }) => (
                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldTitle>Forms &amp; hooks bundle</FieldTitle>
                      <FieldDescription>Zod resolvers, persistence, wizard and array hooks.</FieldDescription>
                    </FieldContent>
                    <Switch checked={Boolean(field.value)} onCheckedChange={(v) => field.onChange(Boolean(v))} />
                  </Field>
                )}
              />
            </FieldGroup>
          ) : null}

          {wizard.index === 2 ? (
            <div className="bg-muted/50 flex flex-col gap-2 rounded-md border p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Package</span>
                <span className="font-mono font-medium">
                  {values.packageScope}/{values.projectName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Target</span>
                <span>{values.framework}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Modules</span>
                <span>
                  {[values.includeCharts ? "Charts" : null, values.includeForms ? "Forms" : null].filter(Boolean).join(", ") || "Core only"}
                </span>
              </div>
              {submitState.isSuccess ? (
                <Badge className="mt-2 self-start">Configuration confirmed</Badge>
              ) : null}
            </div>
          ) : null}
        </CardContent>
        <CardFooter className="flex justify-between gap-2">
          <Button type="button" variant="outline" disabled={wizard.isFirst} onClick={wizard.back}>
            Back
          </Button>
          {wizard.isLast ? (
            <Button type="submit" disabled={submitState.isSubmitting}>
              {submitState.isSubmitting ? "Saving..." : "Confirm setup"}
            </Button>
          ) : (
            <Button type="button" onClick={() => void wizard.next()}>
              Continue
            </Button>
          )}
        </CardFooter>
      </form>
    </Card>
  )
}

// ---------------------------------------------------------------------------
// 4. Dynamic Field Array / Repeater Form
// ---------------------------------------------------------------------------

const inviteSchema = z.object({
  teamName: z.string().trim().min(2, "Team name is required."),
  members: z
    .array(
      z.object({
        email: z.string().trim().email("Valid email required."),
        role: z.enum(["owner", "editor", "viewer"]),
      }),
    )
    .min(1, "Keep at least one team member."),
})

export function DynamicFieldArrayDemo() {
  const form = useZodForm(inviteSchema, {
    mode: "onTouched",
    defaultValues: {
      teamName: "Design Systems",
      members: [
        { email: "james@studio.dev", role: "owner" },
        { email: "alex@studio.dev", role: "editor" },
      ],
    },
  })
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "members" })
  const [saved, setSaved] = useState<z.output<typeof inviteSchema> | null>(null)

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle>Team Invites (Field Array)</CardTitle>
          <CardDescription>Dynamic repeatable rows validated with `useFieldArray` + Zod arrays.</CardDescription>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={() => append({ email: "", role: "editor" })}>
          <Plus className="mr-1.5 size-3.5" />
          Add member
        </Button>
      </CardHeader>
      <form onSubmit={form.handleSubmit((data) => setSaved(data))} noValidate>
        <CardContent className="flex flex-col gap-4">
          <Controller
            name="teamName"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="arr-team">Team name</FieldLabel>
                <Input id="arr-team" aria-invalid={fieldState.invalid} {...field} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <div className="flex flex-col gap-3">
            {fields.map((row, index) => (
              <div key={row.id} className="grid grid-cols-1 items-start gap-2 md:grid-cols-[1fr_160px_auto]">
                <Controller
                  name={`members.${index}.email`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <Input placeholder="teammate@company.com" aria-invalid={fieldState.invalid} {...field} />
                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  )}
                />
                <Controller
                  name={`members.${index}.role`}
                  control={form.control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={(v) => field.onChange(String(v) as "owner" | "editor" | "viewer")}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="owner">Owner</SelectItem>
                        <SelectItem value="editor">Editor</SelectItem>
                        <SelectItem value="viewer">Viewer</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  disabled={fields.length <= 1}
                  aria-label="Remove member"
                  onClick={() => remove(index)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </div>
          {saved ? (
            <pre className="bg-muted text-muted-foreground overflow-x-auto rounded-md p-3 text-xs">
              {JSON.stringify(saved, null, 2)}
            </pre>
          ) : null}
        </CardContent>
        <CardFooter className="flex justify-between">
          <span className="text-muted-foreground text-xs">{fields.length} member(s)</span>
          <Button type="submit">Send invites</Button>
        </CardFooter>
      </form>
    </Card>
  )
}

// ---------------------------------------------------------------------------
// 5. Reusable Form Hooks Sandbox
// ---------------------------------------------------------------------------

const noteSchema = z.object({
  title: z.string().trim().min(3, "Title needs at least 3 characters."),
  body: z.string().trim().min(10, "Write at least 10 characters."),
})

export function FormHooksSandboxDemo() {
  const form = useZodForm(noteSchema, {
    mode: "onChange",
    defaultValues: { title: "", body: "" },
  })
  const { hasDraft, clearDraft } = useFormPersist(form, "ui-studio-demo-hooks-sandbox-v1")
  const [guardEnabled, setGuardEnabled] = useState(true)
  useUnsavedChanges(form.formState.isDirty, guardEnabled)

  const submitState = useAsyncSubmit(async (values: z.output<typeof noteSchema>) => {
    await new Promise((resolve) => setTimeout(resolve, 400))
    if (values.title.toLowerCase().includes("fail")) {
      throw new Error("Simulated server rejection (title contained 'fail').")
    }
    clearDraft()
    form.reset(values)
    return { savedAt: new Date().toLocaleTimeString(), ...values }
  })

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <div>
          <CardTitle>Form Hooks Sandbox</CardTitle>
          <CardDescription>
            Live testbed for `useZodForm`, `useFormPersist`, `useUnsavedChanges`, and `useAsyncSubmit`.
          </CardDescription>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge variant={form.formState.isDirty ? "default" : "secondary"}>
            {form.formState.isDirty ? "Dirty" : "Clean"}
          </Badge>
          <Badge variant={hasDraft ? "outline" : "secondary"}>{hasDraft ? "Draft persisted" : "No draft"}</Badge>
          <Badge variant={submitState.isError ? "destructive" : submitState.isSuccess ? "default" : "secondary"}>
            {submitState.status}
          </Badge>
        </div>
      </CardHeader>
      <form onSubmit={form.handleSubmit((data) => void submitState.submit(data))} noValidate>
        <CardContent className="flex flex-col gap-4">
          <Controller
            name="title"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="hook-title">Title (include "fail" to test error capture)</FieldLabel>
                <Input id="hook-title" placeholder="Release notes v1.0" aria-invalid={fieldState.invalid} {...field} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="body"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="hook-body">Summary</FieldLabel>
                <Textarea id="hook-body" rows={3} placeholder="Type here and reload to verify localStorage draft recovery..." {...field} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>Unload guard (`useUnsavedChanges`)</FieldTitle>
              <FieldDescription>Warns before closing the tab while dirty.</FieldDescription>
            </FieldContent>
            <Switch checked={guardEnabled} onCheckedChange={(v) => setGuardEnabled(Boolean(v))} />
          </Field>
          {submitState.error ? <p className="text-destructive text-xs">{submitState.error}</p> : null}
          {submitState.result ? (
            <pre className="bg-muted text-muted-foreground overflow-x-auto rounded-md p-3 text-xs">
              {JSON.stringify(submitState.result, null, 2)}
            </pre>
          ) : null}
        </CardContent>
        <CardFooter className="flex flex-wrap justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              form.reset({ title: "", body: "" })
              clearDraft()
              submitState.resetStatus()
            }}
          >
            Clear draft &amp; reset
          </Button>
          <Button type="submit" disabled={submitState.isSubmitting}>
            {submitState.isSubmitting ? "Submitting..." : "Submit async"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
