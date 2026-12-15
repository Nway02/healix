// Builds the Healix mobile app and packages it for Vercel
// (Build Output API, written to .vercel/output):
//   static/            -> the Healix phone app (apps/app), installable as a home-screen app
//   functions/api.func -> the Express API as one serverless function
//   functions/ai.func  -> Healix's own AI (model file included, no API key)
// Build:  node vercel-build.mjs
// Deploy: vercel deploy --prebuilt --prod
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";
import { rm, mkdir, cp, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { build as esbuild } from "esbuild";
import { getModel } from "./ai-model.mjs";

globalThis.require = createRequire(import.meta.url);
const BANNER = `import { createRequire as __cr } from 'node:module';
import __p from 'node:path';
import __u from 'node:url';
globalThis.require = __cr(import.meta.url);
globalThis.__filename = __u.fileURLToPath(import.meta.url);
globalThis.__dirname = __p.dirname(globalThis.__filename);`;

const root = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.join(root, "apps", "app");
const apiDir = path.join(root, "apps", "api");
const out = path.join(root, ".vercel", "output");
const staticDir = path.join(out, "static");
const funcDir = path.join(out, "functions", "api.func");

await rm(out, { recursive: true, force: true });
await mkdir(funcDir, { recursive: true });

// 1. App: the website's design rebuilt as a phone app (installable, calls /api on the same address)
execSync("npx vite build", { cwd: appDir, stdio: "inherit", env: { ...process.env, NODE_ENV: "production" } });
await cp(path.join(appDir, "dist"), staticDir, { recursive: true });

// 2. Table-creation SQL from the Drizzle schema, made idempotent (no database connection needed)
const schemaSql = execSync("npx drizzle-kit export --config ./drizzle.config.ts", {
  cwd: path.join(root, "packages", "db"),
  env: { ...process.env, DATABASE_URL: process.env.DATABASE_URL || "postgres://build@localhost/build" },
  encoding: "utf8",
})
  .replace(/^[\s\S]*?(?=CREATE )/, "") // drop any CLI banner before the first statement
  .replaceAll("CREATE TABLE ", "CREATE TABLE IF NOT EXISTS ")
  .replaceAll("CREATE INDEX ", "CREATE INDEX IF NOT EXISTS ")
  .replaceAll("CREATE UNIQUE INDEX ", "CREATE UNIQUE INDEX IF NOT EXISTS ")
  // Foreign keys: wrap each in a block that ignores "constraint already exists"
  .replace(
    /^(ALTER TABLE "[^"]+" ADD CONSTRAINT [^;]+;)/gm,
    (stmt) => `DO $$ BEGIN ${stmt} EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
  );
if (!schemaSql.includes("CREATE TABLE IF NOT EXISTS")) {
  throw new Error("drizzle-kit export produced no CREATE TABLE statements");
}
if (/^(ALTER TABLE|CREATE TYPE)/m.test(schemaSql)) {
  throw new Error("Schema has ALTER TABLE / CREATE TYPE statements that are not idempotent; update vercel-build.mjs");
}

// 3. API function (single ESM bundle)
await esbuild({
  entryPoints: [path.join(apiDir, "src", "vercel.ts")],
  platform: "node",
  target: "node22",
  bundle: true,
  format: "esm",
  outfile: path.join(funcDir, "index.mjs"),
  external: ["pg-native", "pino-pretty", "*.node"],
  define: {
    "process.env.NODE_ENV": '"production"',
    __SCHEMA_SQL__: JSON.stringify(schemaSql),
  },
  logLevel: "info",
  banner: { js: BANNER },
});
await writeFile(
  path.join(funcDir, ".vc-config.json"),
  JSON.stringify(
    { runtime: "nodejs22.x", handler: "index.mjs", launcherType: "Nodejs", shouldAddHelpers: false, maxDuration: 60, regions: ["sin1"] },
    null,
    2,
  ),
);

// 4. AI function: model + its runtime + the example sentences already turned into vectors
const aiDir = path.join(out, "functions", "ai.func");
const modelDir = path.join(aiDir, "model");
const runtimeDir = path.join(aiDir, "node_modules", "onnxruntime-web");
const cacheDir = path.join(root, "node_modules", ".cache", "healix-model");
await getModel(cacheDir);
await cp(cacheDir, modelDir, { recursive: true });
const ortDir = path.join(path.dirname(createRequire(path.join(apiDir, "package.json")).resolve("onnxruntime-web")));
await mkdir(path.join(runtimeDir, "dist"), { recursive: true });
for (const f of ["ort.node.min.mjs", "ort-wasm-simd-threaded.mjs", "ort-wasm-simd-threaded.wasm"]) await cp(path.join(ortDir, f), path.join(runtimeDir, "dist", f));
await writeFile(path.join(runtimeDir, "package.json"), JSON.stringify({ name: "onnxruntime-web", type: "module", exports: "./dist/ort.node.min.mjs" }));
// The runtime's own dependency. Found from its location so the matching version is used
const common = path.resolve(path.dirname(createRequire(path.join(ortDir, "x.js")).resolve("onnxruntime-common")), "../..");
for (const f of ["package.json", "dist/esm"]) await cp(path.join(common, f), path.join(aiDir, "node_modules", "onnxruntime-common", f), { recursive: true });
const bundleAi = (entry, outfile) =>
  esbuild({
    entryPoints: [path.join(apiDir, "src", entry)],
    platform: "node", target: "node22", bundle: true, format: "esm", outfile,
    external: ["onnxruntime-web"], banner: { js: BANNER }, logLevel: "info",
  });
await bundleAi("ai-vercel.ts", path.join(aiDir, "index.mjs"));
const prepare = path.join(aiDir, "prepare.mjs");
await bundleAi("triage/engine.ts", prepare);
const count = await (await import(pathToFileURL(prepare).href)).writeVectors(modelDir);
await rm(prepare);
console.log(`AI ready: ${count} example sentences`);
await writeFile(
  path.join(aiDir, ".vc-config.json"),
  JSON.stringify(
    { runtime: "nodejs22.x", handler: "index.mjs", launcherType: "Nodejs", shouldAddHelpers: false, memory: 2048, maxDuration: 60, regions: ["sin1"] },
    null,
    2,
  ),
);

// 5. Routing: /api/* -> function, real files -> static, everything else -> app index.html
await writeFile(
  path.join(out, "config.json"),
  JSON.stringify(
    {
      version: 3,
      routes: [
        { src: "^/api/ai(?:/.*)?$", dest: "/ai" },
        { src: "^/api(?:/.*)?$", dest: "/api" },
        { src: "^/assets/.*", headers: { "cache-control": "public, max-age=31536000, immutable" }, continue: true },
        { handle: "filesystem" },
        { src: "/.*", dest: "/index.html" },
      ],
    },
    null,
    2,
  ),
);

console.log(`\nVercel output ready: ${out}`);
