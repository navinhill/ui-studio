import { runDbContractTests } from "@navin_hill/testing";

import { createNeonDb } from "./index.ts";

const url = process.env.TEST_NEON_DATABASE_URL;
if (url) {
  runDbContractTests({
    name: "neon",
    async createDb() {
      const handle = createNeonDb(url);
      await handle.migrate();
      return { db: handle.db, close: () => handle.close() };
    },
  });
}
