import { test } from "node:test"
import assert from "node:assert/strict"
import { MockAgentStream, MOCK_SCENARIOS, getMockScenario } from "./mock.ts"
import type { AgentStreamPart } from "./agent-stream.ts"

test("plays back scenario parts in order through onPart", () => {
  const emitted: AgentStreamPart[] = []
  const port = new MockAgentStream(MOCK_SCENARIOS["dashboard"]!)
  port.stream({ messages: [] }, (part) => emitted.push(part))
  // stream is async; wait for microtask
  return new Promise<void>((resolve) => setTimeout(resolve, 10)).then(() => {
    assert.equal(emitted.length, 2)
    assert.equal(emitted[0]!.type, "text")
    assert.equal(emitted[1]!.type, "declarative-surface")
    assert.equal((emitted[1] as { surfaceId: string }).surfaceId, "ops")
  })
})

test("records approval decisions", async () => {
  const port = new MockAgentStream(MOCK_SCENARIOS["approval-gated"]!)
  const emitted: AgentStreamPart[] = []
  port.stream({ messages: [] }, (part) => emitted.push(part))
  await new Promise<void>((resolve) => setTimeout(resolve, 10))
  await port.decideApproval("req-1", "approve")
  assert.equal(port.approvals.length, 1)
  assert.equal(port.approvals[0]!.requestId, "req-1")
  assert.equal(port.approvals[0]!.decision, "approve")
})

test("stop halts playback when called mid-stream", async () => {
  const port = new MockAgentStream(MOCK_SCENARIOS["dashboard"]!)
  const emitted: AgentStreamPart[] = []
  let stopped = false
  const promise = port.stream({ messages: [] }, (part) => {
    emitted.push(part)
    if (!stopped && emitted.length === 1) {
      stopped = true
      port.stop()
    }
  })
  await promise
  // stop() after first part prevents the second part
  assert.equal(emitted.length, 1)
  // stop() sets internal stopped flag (checked via behavior: no more parts emitted)
  assert.ok(true)
})

test("getMockScenario returns known scenarios and undefined for unknown", () => {
  assert.ok(getMockScenario("dashboard"))
  assert.ok(getMockScenario("prose-widgets"))
  assert.equal(getMockScenario("does-not-exist"), undefined)
  assert.equal(Object.keys(MOCK_SCENARIOS).length, 3)
})