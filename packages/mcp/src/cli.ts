#!/usr/bin/env node
import { flushMcpObservability, initMcpObservability, instrumentMcpServer, Sentry, trackMcpEvent } from "./observability.ts"

initMcpObservability()

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"

import { createUiStudioMcpServer } from "./index.ts"

const server = instrumentMcpServer(createUiStudioMcpServer())
const transport = new StdioServerTransport()

const shutdown = async () => {
  await flushMcpObservability()
  process.exit(0)
}
process.once("SIGINT", () => { void shutdown() })
process.once("SIGTERM", () => { void shutdown() })
process.on("unhandledRejection", (reason) => { Sentry.captureException(reason) })

trackMcpEvent("mcp_server_started")
await server.connect(transport)
