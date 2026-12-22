#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"

import { createUiStudioMcpServer } from "./index.ts"

const server = createUiStudioMcpServer()
const transport = new StdioServerTransport()
await server.connect(transport)
