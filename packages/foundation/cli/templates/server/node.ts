import { serve } from "@hono/node-server";

import { createProjectServer } from "./app.ts";

const port = Number(process.env.PORT ?? __DEFAULT_PORT__);
const server = await createProjectServer(port);

serve({ fetch: server.app.fetch, port, hostname: "127.0.0.1" }, () => {
  console.log(`[project] listening on http://127.0.0.1:${port} - ${server.summary}`);
});

async function shutdown(): Promise<void> {
  await server.close();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);