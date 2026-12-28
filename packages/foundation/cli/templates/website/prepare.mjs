import { cpSync, existsSync } from "node:fs";
import path from "node:path";

const slug = "__SLUG__";
const root = path.resolve(import.meta.dirname, "..");
const pkgDir = path.join(root, "node_modules", "@navin_hill", "ui-studio-templates");
const source = path.join(pkgDir, "assets", slug);
const target = path.join(root, "public", "templates", slug);

if (existsSync(source)) {
  cpSync(source, target, { recursive: true, force: false, errorOnExist: false });
  console.log(`[prepare] Template media ready at public/templates/${slug}`);
  process.exit(0);
}

if (existsSync(pkgDir)) {
  console.log(`[prepare] Template "${slug}" serves optimized media directly from Cloudflare R2 CDN.`);
  process.exit(0);
}

console.warn(`[prepare] @navin_hill/ui-studio-templates not found in node_modules. Run pnpm install first.`);
process.exit(0);
