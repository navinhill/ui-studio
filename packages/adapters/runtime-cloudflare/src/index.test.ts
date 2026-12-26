import assert from "node:assert/strict";
import { test } from "node:test";

import { createCloudflareRuntime } from "./index.ts";

test("cloudflare runtime trusts only cf-connecting-ip", () => {
  const runtime = createCloudflareRuntime({ isProduction: true });
  assert.equal(runtime.kind, "cloudflare");
  assert.equal(runtime.isProduction, true);
  const request = new Request("https://app.example/api/me", {
    headers: { "cf-connecting-ip": "203.0.113.9", "x-forwarded-for": "1.2.3.4" },
  });
  assert.equal(runtime.getClientIp(request), "203.0.113.9");
  const spoofed = new Request("https://app.example/api/me", {
    headers: { "x-forwarded-for": "1.2.3.4" },
  });
  assert.equal(runtime.getClientIp(spoofed), null);
});
