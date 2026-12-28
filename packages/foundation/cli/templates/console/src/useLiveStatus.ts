import { useEffect, useState } from "react";

export interface LiveCapability {
  id: string;
  state: string;
  adapter: string;
  adapterLabel: string;
  activeAdapter: string;
  fallback: string;
  scope: string;
  packages: string[];
}

export interface LiveStatus {
  ok: boolean;
  name: string;
  checkedAt: string;
  profile?: string | null;
  capabilities: LiveCapability[];
  apps: string[];
  packages: string[];
}

export function useLiveStatus(enabled: boolean): { status: LiveStatus | null; error: string | null; loading: boolean } {
  const [status, setStatus] = useState<LiveStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(enabled);
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setLoading(true);
    fetch("/api/project/status")
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`))))
      .then((data: LiveStatus) => {
        if (cancelled) return;
        setStatus(data);
        setError(null);
        setLoading(false);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : String(cause));
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled]);
  return { status, error, loading };
}