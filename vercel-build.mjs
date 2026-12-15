// Builds the Healix mobile app for the web and packages it for Vercel
// (Build Output API, written to .vercel/output):
//   static/            -> the Expo mobile app exported for browsers, installable as a home-screen app
//   functions/api.func -> the Express API as one serverless function
// Build:  node vercel-build.mjs
// Deploy: vercel deploy --prebuilt --prod
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";
import { rm, mkdir, cp, writeFile, readFile } from "node:fs/promises";
import { build as esbuild } from "esbuild";

globalThis.require = createRequire(import.meta.url);

const root = path.dirname(fileURLToPath(import.meta.url));
const mobileDir = path.join(root, "apps", "mobile");
const apiDir = path.join(root, "apps", "api");
const out = path.join(root, ".vercel", "output");
const staticDir = path.join(out, "static");
const funcDir = path.join(out, "functions", "api.func");

await rm(out, { recursive: true, force: true });
await mkdir(funcDir, { recursive: true });

// 1. Mobile app -> web export (calls /api on the same address)
await rm(path.join(mobileDir, "dist"), { recursive: true, force: true });
execSync("npx expo export --platform web --clear", {
  cwd: mobileDir,
  stdio: "inherit",
  env: { ...process.env, NODE_ENV: "production", EXPO_PUBLIC_SAME_ORIGIN_API: "1" },
});
await cp(path.join(mobileDir, "dist"), staticDir, { recursive: true });

// 2. Make it installable on phones ("Add to Home Screen" opens full screen like an app)
const icons = path.join(staticDir, "icons");
await mkdir(icons, { recursive: true });
const srcIcon = path.join(mobileDir, "assets", "images", "icon.png");
for (const size of [180, 192, 512]) {
  execSync(`sips -z ${size} ${size} "${srcIcon}" --out "${path.join(icons, `icon-${size}.png`)}"`, {
    stdio: "ignore",
  });
}
await writeFile(
  path.join(staticDir, "manifest.webmanifest"),
  JSON.stringify(
    {
      name: "Healix — Care Without Borders",
      short_name: "Healix",
      description: "Multilingual healthcare companion for foreigners in Korea",
      start_url: "/",
      scope: "/",
      display: "standalone",
      orientation: "portrait",
      background_color: "#FFFFFF",
      theme_color: "#1E3A8A",
      icons: [
        { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
      ],
    },
    null,
    2,
  ),
);
const indexPath = path.join(staticDir, "index.html");
let html = await readFile(indexPath, "utf8");
html = html.replace(
  "</head>",
  `  <link rel="manifest" href="/manifest.webmanifest" />
  <link rel="apple-touch-icon" href="/icons/icon-180.png" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="Healix" />
  <meta name="theme-color" content="#1E3A8A" />
  <meta name="description" content="Healix: AI symptom guidance, medical translation, English-friendly clinics and insurance help for foreigners in Korea." />
</head>`,
);
html = html.replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />');
await writeFile(indexPath, html);

// 3. Table-creation SQL from the Drizzle schema, made idempotent (no database connection needed)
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

// 4. API function (single ESM bundle)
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
  banner: {
    js: `import { createRequire as __cr } from 'node:module';
import __p from 'node:path';
import __u from 'node:url';
globalThis.require = __cr(import.meta.url);
globalThis.__filename = __u.fileURLToPath(import.meta.url);
globalThis.__dirname = __p.dirname(globalThis.__filename);`,
  },
});
await writeFile(
  path.join(funcDir, ".vc-config.json"),
  JSON.stringify(
    { runtime: "nodejs22.x", handler: "index.mjs", launcherType: "Nodejs", shouldAddHelpers: false, maxDuration: 60 },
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
        { src: "^/api(?:/.*)?$", dest: "/api" },
        { handle: "filesystem" },
        { src: "/.*", dest: "/index.html" },
      ],
    },
    null,
    2,
  ),
);

console.log(`\nVercel output ready: ${out}`);
