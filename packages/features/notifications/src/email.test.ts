import assert from "node:assert/strict";
import { test } from "node:test";

import { emailTemplateNames, renderEmailTemplate } from "./email.ts";

const PAYLOADS: Record<string, Record<string, unknown>> = {
  invitation: { organizationName: "Acme Studio", inviterName: "Ada", role: "admin", acceptUrl: "https://app.test/invite/tok" },
  verify_email: { name: "Ada", verifyUrl: "https://app.test/verify/tok" },
  password_reset: { name: "Ada", resetUrl: "https://app.test/reset/tok" },
  magic_link: { url: "https://app.test/magic/tok" },
  otp: { code: "482913" },
  welcome: { name: "Ada", url: "https://app.test/app" },
  notification: { title: "New comment", body: "Ada replied to your task.", actionUrl: "https://app.test/tasks/1" },
  alert: { title: "Queue backlog", body: "12 jobs delayed", severity: "warning", actionUrl: "https://app.test/admin" },
};

test("notifications/email: every registered template renders html, text and a subject", async () => {
  assert.deepEqual(emailTemplateNames.slice().sort(), Object.keys(PAYLOADS).sort());
  for (const name of emailTemplateNames) {
    const rendered = await renderEmailTemplate(
      { template: name, payload: PAYLOADS[name]! },
      { appName: "Acme", from: "Acme <no-reply@acme.test>", replyTo: "support@acme.test" },
    );
    assert.ok(rendered.subject.length > 0, `${name} subject`);
    assert.match(rendered.html, /<html/i, `${name} html document`);
    assert.ok(rendered.text.length > 0, `${name} text`);
    assert.ok(rendered.html.includes("Acme"), `${name} includes appName`);
    assert.equal(rendered.from, "Acme <no-reply@acme.test>");
    assert.equal(rendered.replyTo, "support@acme.test");
  }
});

test("notifications/email: invitation, otp and alert payloads flow into subject, html and text", async () => {
  const invitation = await renderEmailTemplate({
    template: "invitation",
    payload: PAYLOADS.invitation!,
  });
  assert.equal(invitation.subject, "You're invited to join Acme Studio");
  assert.ok(invitation.html.includes("https://app.test/invite/tok"));
  assert.ok(invitation.text.includes("admin"));
  assert.ok(invitation.text.includes("https://app.test/invite/tok"));

  const otp = await renderEmailTemplate({ template: "otp", payload: { code: "482913" } });
  assert.ok(otp.html.includes("482913"));
  assert.ok(otp.text.includes("482913"));

  const alert = await renderEmailTemplate({ template: "alert", payload: PAYLOADS.alert! });
  assert.equal(alert.subject, "[WARNING] Queue backlog");
  assert.ok(alert.html.includes("12 jobs delayed"));
});

test("notifications/email: actionUrl falls back to options.url, theme overrides apply, unknown template throws", async () => {
  const notification = await renderEmailTemplate(
    { template: "notification", payload: { title: "Heads up" } },
    { url: "https://app.test/fallback", theme: { primary: "#123456" } },
  );
  assert.ok(notification.html.includes("https://app.test/fallback"));
  assert.ok(notification.html.includes("#123456"));
  assert.equal(notification.subject, "Heads up");

  await assert.rejects(() => renderEmailTemplate({ template: "does_not_exist", payload: {} }), /Unknown email template/);
});
