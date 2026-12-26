import assert from "node:assert/strict";
import { test } from "node:test";

import type { MailMessage } from "@navin_hill/contracts";

import { createConsoleMail } from "./index.ts";

const UUID_SUFFIX = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

test("mail-console: logs one line, calls the sink and returns a console_<uuid> id", async () => {
  const lines: string[] = [];
  const sunk: MailMessage[] = [];
  const mail = createConsoleMail({
    sink: (message) => sunk.push(message),
    logger: (line) => lines.push(line),
  });
  assert.equal(mail.kind, "console");

  const message: MailMessage = {
    from: "Navin <no-reply@navin.test>",
    to: ["ada@example.test", "grace@example.test"],
    subject: "Reset your password",
    text: "Choose a new password",
  };
  const result = await mail.send(message);

  assert.match(result.messageId, new RegExp(`^console_${UUID_SUFFIX}$`));
  assert.equal(result.provider, "console");
  assert.deepEqual(sunk, [message]);
  assert.equal(sunk[0], message);
  assert.equal(lines.length, 1);
  assert.match(lines[0]!, /no-reply@navin\.test/);
  assert.match(lines[0]!, /ada@example\.test, grace@example\.test/);
  assert.match(lines[0]!, /Reset your password/);
});

test("mail-console: single recipient strings, default console.log and unique ids", async () => {
  const original = console.log;
  const lines: string[] = [];
  console.log = (...args: unknown[]) => {
    lines.push(args.map((arg) => String(arg)).join(" "));
  };
  try {
    const mail = createConsoleMail();
    const first = await mail.send({ from: "a@navin.test", to: "b@example.test", subject: "One", text: "1" });
    const second = await mail.send({ from: "a@navin.test", to: "b@example.test", subject: "Two", text: "2" });

    assert.notEqual(first.messageId, second.messageId);
    assert.equal(first.provider, "console");
    assert.equal(second.provider, "console");
    assert.equal(lines.length, 2);
    assert.match(lines[0]!, /a@navin\.test -> b@example\.test/);
    assert.match(lines[0]!, /One/);
    assert.match(lines[1]!, /Two/);
  } finally {
    console.log = original;
  }
});
