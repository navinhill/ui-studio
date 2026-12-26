import { runDbContractTests } from "@navin_hill/testing";

import { createMemoryDb } from "./index.ts";

runDbContractTests({
  name: "memory",
  async createDb() {
    const handle = await createMemoryDb();
    return { db: handle.db, close: () => handle.close() };
  },
});
