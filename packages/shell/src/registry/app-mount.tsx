'use client';

import {
  Suspense,
  lazy,
  useMemo,
  type ComponentType,
  type ReactNode,
} from 'react';

import type { AppProps } from '@navin_hill/ui-studio-shell/context';
import type {
  AppCapability,
  AppManifest,
} from '@navin_hill/ui-studio-shell/manifest';

import { Spinner } from '@navin_hill/ui-studio/spinner';

/**
 * Mount an app's React component in the content panel, honoring its `mount`
 * strategy and verifying it has every capability it declared.
 *
 * `iframe` mounts render an isolated container (no shared runtime/theme/data);
 * `content-panel` mounts render the lazily-loaded component natively.
 *
 * The host passes `account` + `ctx` (the data/chat/storage contract). If the
 * registry entry is missing required capabilities, we render a clear refusal
 * instead of mounting half-working UI.
 */

interface AppMountViewProps {
  manifest: AppManifest;
  props: AppProps;
  hostCapabilities: ReadonlySet<AppCapability>;
}

export function AppMountView({
  manifest,
  props,
  hostCapabilities,
}: AppMountViewProps): ReactNode {
  if (manifest.mount === 'iframe') {
    if (!manifest.iframe?.src) {
      return (
        <MountError
          title={manifest.title}
          message="This app is configured as an iframe mount but has no source URL."
        />
      );
    }
    return (
      <iframe
        src={manifest.iframe.src}
        sandbox={
          manifest.iframe.sandbox?.join(' ') ??
          'allow-scripts allow-same-origin allow-forms'
        }
        title={manifest.title}
        className="h-full w-full border-0"
      />
    );
  }

  const missing = (manifest.capabilities ?? []).filter(
    (capability) => !hostCapabilities.has(capability),
  );

  if (missing.length > 0) {
    return (
      <MountError
        title={manifest.title}
        message={`This app requires capabilities the host does not provide: ${missing.join(', ')}.`}
      />
    );
  }

  if (!manifest.loader) {
    return (
      <MountError
        title={manifest.title}
        message="This app is not an import mount and cannot be rendered by the registry. Open it through its workspace route."
      />
    );
  }

  return (
    <Suspense fallback={<MountFallback />}>
      <NativeApp mount={manifest.loader} props={props} />
    </Suspense>
  );
}

function NativeApp({
  mount,
  props,
}: {
  mount: NonNullable<AppManifest['loader']>;
  props: AppProps;
}) {
  const Component = useMemo(
    () => lazy(mount) as ComponentType<AppProps>,
    [mount],
  );
  return <Component {...props} />;
}

function MountFallback() {
  return (
    <div className="flex h-full min-h-0 items-center justify-center">
      <Spinner className="size-5" />
    </div>
  );
}

function MountError({ title, message }: { title: string; message: string }) {
  return (
    <div className="flex h-full items-center justify-center p-6">
      <div className="text-muted-foreground max-w-sm text-center text-sm">
        <p className="text-foreground mb-1 font-semibold">{title}</p>
        <p>{message}</p>
      </div>
    </div>
  );
}
