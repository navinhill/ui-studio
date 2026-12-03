'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import { ArrowLeft, ArrowRight, RefreshCw } from 'lucide-react';
import type { PanelImperativeHandle } from 'react-resizable-panels';

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@navin_hill/ui-studio/resizable';
import { cn } from '@navin_hill/ui-studio/utils';

import { CodePanel, type MockFile } from './code-panel';
import {
  WebPreview,
  WebPreviewBody,
  WebPreviewNavigation,
  WebPreviewNavigationButton,
} from './web-preview';

const mockFiles: MockFile[] = [
  {
    content: `import { useState } from "react";
import { Button } from "./components/button";
import { Input } from "./components/input";
import { validateForm } from "./utils/helpers";

export function App() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  const handleSubmit = () => {
    const validation = validateForm({ name, email });
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    console.log("Form submitted:", { name, email });
  };

  return (
    <form className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Contact Form</h1>
      <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
      <Input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      {errors.map((error) => (
        <p key={error} className="text-red-500">{error}</p>
      ))}
      <Button onClick={handleSubmit}>Submit</Button>
    </form>
  );
}`,
    language: 'tsx',
    name: 'app.tsx',
    path: 'src/app.tsx',
  },
  {
    content: `export function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

interface FormData {
  name: string;
  email: string;
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export function validateForm(data: FormData): ValidationResult {
  const errors: string[] = [];

  if (!data.name.trim()) {
    errors.push("Name is required");
  }

  if (!data.email.trim()) {
    errors.push("Email is required");
  } else if (!isValidEmail(data.email)) {
    errors.push("Invalid email format");
  }

  return { isValid: errors.length === 0, errors };
}

function isValidEmail(email: string): boolean {
  return /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email);
}`,
    language: 'typescript',
    name: 'helpers.ts',
    path: 'src/utils/helpers.ts',
  },
];

const PREVIEW_SRC_DOC = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      :root { color-scheme: light dark; font-family: system-ui, sans-serif; }
      body { margin: 0; padding: 1.25rem; background: var(--color-bg); color: CanvasText; }
      .card { max-width: 22rem; margin: 2rem auto; padding: 1.5rem; border: 1px solid #8884; border-radius: 12px; }
      h1 { font-size: 1.25rem; margin: 0 0 1rem; }
      label { display: block; font-size: 0.8rem; margin: 0.75rem 0 0.25rem; }
      input { width: 100%; box-sizing: border-box; padding: 0.5rem; border-radius: 8px; border: 1px solid #8886; }
      button { margin-top: 1rem; width: 100%; padding: 0.6rem; border: 0; border-radius: 8px; background: #4f46e5; color: #fff; font-weight: 600; cursor: pointer; }
      p.note { font-size: 0.75rem; opacity: 0.7; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>Contact Form</h1>
      <label for="name">Name</label>
      <input id="name" placeholder="Name" />
      <label for="email">Email</label>
      <input id="email" type="email" placeholder="Email" />
      <p class="note" id="error"></p>
      <button type="button" onclick="submit()">Submit</button>
      <p class="note" id="log"></p>
    </div>
    <script>
      function submit() {
        var name = document.getElementById("name").value.trim();
        var email = document.getElementById("email").value.trim();
        var err = document.getElementById("error");
        var log = document.getElementById("log");
        if (!name) { err.textContent = "Name is required"; return; }
        if (!email) { err.textContent = "Email is required"; return; }
        if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) { err.textContent = "Invalid email format"; return; }
        err.textContent = "";
        log.textContent = "Form submitted: " + name + " <" + email + ">";
        console.log("Form submitted:", { name, email });
      }
    </script>
  </body>
</html>`;

export function IdeWorkbench() {
  const [selectedPath, setSelectedPath] = useState<string>(
    mockFiles[0]?.path ?? '',
  );
  const [openTabs, setOpenTabs] = useState<string[]>(
    mockFiles.map((f) => f.path),
  );
  const [previewOpen, setPreviewOpen] = useState(true);
  const [previewKey, setPreviewKey] = useState(0);
  const previewPanelRef = useRef<PanelImperativeHandle | null>(null);
  const previewSizeRef = useRef(42);

  const currentFile = useMemo(
    () => mockFiles.find((f) => f.path === selectedPath) ?? mockFiles[0]!,
    [selectedPath],
  );

  useEffect(() => {
    const panel = previewPanelRef.current;
    if (!panel) return;
    if (previewOpen) {
      if (panel.isCollapsed()) panel.resize(`${previewSizeRef.current}%`);
    } else if (!panel.isCollapsed()) {
      panel.collapse();
    }
  }, [previewOpen]);

  const handlePreviewResize = (size: { asPercentage: number }) => {
    if (size.asPercentage > 1) previewSizeRef.current = size.asPercentage;
    const isOpen = size.asPercentage > 1;
    if (isOpen !== previewOpen) setPreviewOpen(isOpen);
  };

  return (
    <div data-content-padding="false" className="flex h-full min-h-0 flex-col">
      <ResizablePanelGroup orientation="horizontal" className="h-full w-full">
        <ResizablePanel
          defaultSize={58}
          minSize={30}
          className="flex min-h-0 min-w-0 flex-col overflow-hidden"
        >
          <CodePanel
            files={mockFiles}
            currentFile={currentFile}
            selectedPath={selectedPath}
            setSelectedPath={setSelectedPath}
            openTabs={openTabs}
            setOpenTabs={setOpenTabs}
            previewOpen={previewOpen}
            onTogglePreview={() => setPreviewOpen((open) => !open)}
          />
        </ResizablePanel>

        {previewOpen && <ResizableHandle withHandle />}

        <ResizablePanel
          panelRef={previewPanelRef}
          collapsible
          collapsedSize="0%"
          minSize={20}
          defaultSize={`${previewOpen ? previewSizeRef.current : 0}%`}
          onResize={handlePreviewResize}
          className={cn(
            'bg-card/20 flex min-h-0 min-w-0 flex-col overflow-hidden',
          )}
        >
          <WebPreview defaultUrl="" className="rounded-none border-0">
            <WebPreviewNavigation className="border-border/60 bg-muted/20 flex h-8 shrink-0 items-center gap-1 border-b px-1">
              <WebPreviewNavigationButton tooltip="Back" disabled>
                <ArrowLeft className="size-3.5" />
              </WebPreviewNavigationButton>
              <WebPreviewNavigationButton tooltip="Forward" disabled>
                <ArrowRight className="size-3.5" />
              </WebPreviewNavigationButton>
              <WebPreviewNavigationButton
                tooltip="Reload preview"
                onClick={() => setPreviewKey((k) => k + 1)}
              >
                <RefreshCw className="size-3.5" />
              </WebPreviewNavigationButton>
              <span className="text-muted-foreground ml-2 truncate text-xs">
                Live preview
              </span>
            </WebPreviewNavigation>
            <WebPreviewBody
              key={previewKey}
              title="Live preview"
              srcDoc={PREVIEW_SRC_DOC}
            />
          </WebPreview>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
