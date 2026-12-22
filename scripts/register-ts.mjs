// Lets Node run the project's TypeScript directly (type stripping), for the seed
// script and the tests:  node --import ./scripts/register-ts.mjs <file>
//   "@/x"        -> project root
//   "./x"        -> ./x.ts, ./x.tsx or ./x/index.ts
//   "x.jpg"      -> { src, width, height } like a Next.js static image import
//   "server-only"-> empty module
import { existsSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const isFile = (file) => existsSync(file) && statSync(file).isFile();

function find(base) {
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, `${base}.mjs`, `${base}.js`, path.join(base, "index.ts")]) {
    if (isFile(candidate)) return pathToFileURL(candidate).href;
  }
  return null;
}

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
    if (specifier.startsWith("@/")) {
      const url = find(path.join(root, specifier.slice(2)));
      if (url) return { url, shortCircuit: true };
    }
    if (/^\.{1,2}\//.test(specifier) && context.parentURL?.startsWith("file:")) {
      const url = find(path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier));
      if (url) return { url, shortCircuit: true };
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (/\.(jpe?g|png|webp|avif)$/.test(url)) {
      const file = path.relative(root, fileURLToPath(url)).replaceAll("\\", "/");
      return { format: "module", shortCircuit: true, source: `export default ${JSON.stringify({ src: file, width: 0, height: 0 })};` };
    }
    return next(url, context);
  },
});
