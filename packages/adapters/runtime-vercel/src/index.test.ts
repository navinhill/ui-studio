import assert from "node:assert/strict";
import { test } from "node:test";

import { createVercelRuntime } from "./index.ts";

test("vercel runtime reads x-real-ip then x-forwarded-for", () => {
  const runtime = createVercelRuntime({ isProduction: false });
  assert.equal(runtime.kind, "vercel");
  const real = new Request("https://app.example/api/me", {
    headers: { "x-real-ip": "198.51.100.8", "x-forwarded-for": "1.2.3.4" },
  });
  assert.equal(runtime.getClientIp(real), "198.51.100.8");
  const forwarded = new Request("https://app.example/api/me", {
    headers: { "x-forwarded-for": "198.51.100.9, 10.0.0.1" },
  });
  assert.equal(runtime.getClientIp(forwarded), "198.51.100.9");
});
