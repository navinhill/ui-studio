import { runDbContractTests } from "@navin_hill/testing";

import { createPgliteDb } from "./index.ts";

runDbContractTests({
  name: "pglite",
  async createDb() {
    const handle = await createPgliteDb({ dataDir: "memory://", migrate: true });
    return { db: handle.db, close: () => handle.close() };
  },
});
