import { cpSync, existsSync } from "node:fs";
import path from "node:path";

const slug = "__SLUG__";
const root = path.resolve(import.meta.dirname, "..");
const source = path.join(root, "node_modules", "@navin_hill", "ui-studio-templates", "assets", slug);
const target = path.join(root, "public", "templates", slug);

if (!existsSync(source)) {
  console.warn(`[prepare] Template assets not found at ${source}. Run pnpm install first.`);
  process.exit(0);
}
cpSync(source, target, { recursive: true, force: false, errorOnExist: false });
console.log(`[prepare] Template media ready at public/templates/${slug}`);