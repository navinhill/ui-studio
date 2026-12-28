"use client"

import * as React from "react"
import { Reveal } from "@navin_hill/ui-studio-motion/react"

import { NotFoundTerminal } from "../../harvested/index.ts"
import { useTemplate } from "../../react.tsx"
import { slotList, slotString } from "../../slots.ts"
import type { TerminalCommandLinkItem } from "./content.ts"

export function TerminalNotFoundPage() {
  const { content, onNavigate } = useTemplate()
  const prompt = slotString(content, "notFound.prompt", "zac@terminal ~ % ")
  const path = slotString(content, "notFound.path", "/missing-directory")
  const errorText = slotString(content, "notFound.errorText", "cd: no such file or directory:")
  const message = slotString(content, "notFound.message", "That route moved, or never existed. Try one of these commands:")
  const footer = slotString(content, "notFound.footer", "Press return while focused to jump back to the desktop.")
  const links = slotList<TerminalCommandLinkItem>(content, "notFound.links")

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center px-4 py-12 sm:px-6">
      <Reveal variant="up" trigger="mount" duration={0.6} className="w-full">
        <NotFoundTerminal
          prompt={prompt}
          path={path}
          errorText={errorText}
          message={message}
          footer={footer}
          links={links}
          onNavigate={onNavigate}
        />
      </Reveal>
    </div>
  )
}
