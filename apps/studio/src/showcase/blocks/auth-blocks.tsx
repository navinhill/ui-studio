import { useState, type FormEvent } from "react"
import { ArrowRight, CheckCircle2, KeyRound, Lock, Mail, ShieldCheck } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MediaArtwork } from "@/primitives/media/media-primitives"

function LoginSplitView() {
  const [email, setEmail] = useState("alex@ui-studio.dev")
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    window.setTimeout(() => setSubmitted(false), 2000)
  }

  return (
    <div className="border-border bg-card grid min-h-[460px] w-full grid-cols-1 overflow-hidden rounded-[var(--ui-radius-panel)] border lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between p-8 lg:flex">
        <div className="absolute inset-0">
          <MediaArtwork pattern="aurora" toneIndex={1} />
        </div>
        <div className="relative z-10 flex items-center gap-2">
          <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-md text-xs font-bold">
            U
          </span>
          <span className="font-heading text-sm font-semibold">ui-studio</span>
        </div>
        <div className="bg-background/85 border-border/80 relative z-10 rounded-[var(--ui-radius-panel)] border p-5 backdrop-blur-md">
          <p className="font-heading text-base font-medium leading-snug">
            &ldquo;One design system, zero framework lock-in. Every app we ship starts from the same tokens and shells.&rdquo;
          </p>
          <p className="text-muted-foreground mt-2 text-xs">Platform Engineering · Internal Studio</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col justify-center gap-5 p-6 sm:p-10">
        <div className="space-y-1">
          <h3 className="font-heading text-xl font-semibold tracking-tight">Welcome back</h3>
          <p className="text-muted-foreground text-xs">Sign in to your workspace using SSO or email credentials.</p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="outline" size="sm">
            <KeyRound className="mr-1.5 size-3.5" /> Passkey
          </Button>
          <Button type="button" variant="outline" size="sm">
            <ShieldCheck className="mr-1.5 size-3.5" /> Enterprise SSO
          </Button>
        </div>

        <div className="relative flex items-center justify-center">
          <Separator />
          <span className="bg-card text-muted-foreground absolute px-2 text-[10px] uppercase tracking-wider">
            Or continue with email
          </span>
        </div>

        <div className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="auth-split-email" className="text-xs">Work email</Label>
            <div className="relative">
              <Mail className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
              <Input
                id="auth-split-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
          <div className="grid gap-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="auth-split-pass" className="text-xs">Password</Label>
              <a href="#/blocks/auth-screens" onClick={(e) => e.preventDefault()} className="text-primary text-[11px] hover:underline">
                Forgot password?
              </a>
            </div>
            <div className="relative">
              <Lock className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
              <Input id="auth-split-pass" type="password" defaultValue="••••••••••••" required className="pl-8" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <Checkbox defaultChecked /> Keep this session active for 30 days
          </label>
        </div>

        <Button type="submit" className="w-full gap-1.5">
          {submitted ? (
            <>
              <CheckCircle2 className="size-4" /> Signed in
            </>
          ) : (
            <>
              Sign in <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </form>
    </div>
  )
}

function SignUpCardView() {
  const [created, setCreated] = useState(false)
  return (
    <div className="flex w-full justify-center py-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <Badge variant="secondary">New Workspace</Badge>
            <span className="text-muted-foreground text-xs">Free MIT Core</span>
          </div>
          <CardTitle className="font-heading pt-1 text-xl">Create your account</CardTitle>
          <CardDescription className="text-xs">
            Provision a workspace with theme tokens, visual builders, and open-code registry access.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1">
              <Label htmlFor="su-first" className="text-xs">First name</Label>
              <Input id="su-first" placeholder="Jordan" />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="su-last" className="text-xs">Last name</Label>
              <Input id="su-last" placeholder="Rivera" />
            </div>
          </div>
          <div className="grid gap-1">
            <Label htmlFor="su-email" className="text-xs">Email</Label>
            <Input id="su-email" type="email" placeholder="jordan@company.com" />
          </div>
          <div className="grid gap-1">
            <Label htmlFor="su-pass" className="text-xs">Password</Label>
            <Input id="su-pass" type="password" placeholder="Create a strong password" />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
          <Button
            type="button"
            className="w-full"
            onClick={() => {
              setCreated(true)
              window.setTimeout(() => setCreated(false), 2000)
            }}
          >
            {created ? "Workspace ready!" : "Create workspace"}
          </Button>
          <p className="text-muted-foreground text-center text-[11px]">
            Already have a workspace?{" "}
            <span className="text-primary font-medium">Sign in instead</span>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}

/**
 * Auth Block Suite (Base UI Login Split + Centered Sign Up, distilled from shadcn login-01..05 & signup-01..05).
 */
export function AuthBlocksSuite() {
  return (
    <Tabs defaultValue="login-split" className="w-full">
      <TabsList className="mb-4">
        <TabsTrigger value="login-split">Split Sign In</TabsTrigger>
        <TabsTrigger value="sign-up">Sign Up Card</TabsTrigger>
      </TabsList>
      <TabsContent value="login-split">
        <LoginSplitView />
      </TabsContent>
      <TabsContent value="sign-up">
        <SignUpCardView />
      </TabsContent>
    </Tabs>
  )
}
