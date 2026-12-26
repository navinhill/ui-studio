import assert from "node:assert/strict";
import { test } from "node:test";

import { createNodeRuntime } from "./index.ts";

test("node runtime can refuse proxy headers", () => {
  const untrusted = createNodeRuntime({ trustProxy: false, isProduction: false });
  const request = new Request("http://localhost/api/me", {
    headers: { "x-forwarded-for": "1.2.3.4" },
  });
  assert.equal(untrusted.getClientIp(request), null);
  const trusted = createNodeRuntime({ trustProxy: true, isProduction: false });
  assert.equal(trusted.getClientIp(request), "1.2.3.4");
  assert.equal(trusted.isSecureRequest(request), false);
});
