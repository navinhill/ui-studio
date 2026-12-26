import assert from "node:assert/strict";
import { test } from "node:test";

import { createNetlifyRuntime } from "./index.ts";

test("netlify runtime prefers x-nf-client-connection-ip", () => {
  const runtime = createNetlifyRuntime({ isProduction: false });
  assert.equal(runtime.kind, "netlify");
  const request = new Request("https://app.example/api/me", {
    headers: { "x-nf-client-connection-ip": "198.51.100.7", "x-forwarded-for": "1.2.3.4" },
  });
  assert.equal(runtime.getClientIp(request), "198.51.100.7");
});
