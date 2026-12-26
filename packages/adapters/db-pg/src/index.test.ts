import { runDbContractTests } from "@navin_hill/testing";

import { createPgDb } from "./index.ts";

const url = process.env.TEST_DATABASE_URL;
if (url) {
  runDbContractTests({
    name: "pg",
    async createDb() {
      const handle = createPgDb(url);
      await handle.migrate();
      return { db: handle.db, close: () => handle.close() };
    },
  });
}
