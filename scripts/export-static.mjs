import { createHash } from "node:crypto";
import {
  readdir,
  readFile,
  writeFile,
  mkdir,
  copyFile,
  cp,
  stat,
} from "node:fs/promises";
import { join } from "node:path";
import { buildCsp, buildHtaccess } from "./static-headers.mjs";

export async function filesUnder(directory) {
  const files = [];
  for (const item of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, item.name);
    if (item.isDirectory()) files.push(...(await filesUnder(path)));
    else if (item.isFile()) files.push(path);
    else throw new Error(`Unexpected filesystem entry: ${path}`);
  }
  return files;
}

const hashes = new Set();
const scriptOrigins = new Set();
const connectOrigins = new Set();
const files = await filesUnder("out");
for (const path of files.filter((path) => path.endsWith(".html"))) {
  const html = await readFile(path, "utf8");
  if (
    /\/_next\/image[?]|https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?[\/"<]/.test(
      html,
    )
  ) {
    throw new Error(`Server dependency or local URL in exported HTML: ${path}`);
  }
  for (const script of html.matchAll(
    /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
  )) {
    const src = script[1].match(/\bsrc="(https:\/\/[^"]+)"/);
    if (src) scriptOrigins.add(new URL(src[1]).origin);
    // Umami posts visits to data-host-url (set explicitly in the component).
    const host = script[1].match(/\bdata-host-url="(https:\/\/[^"]+)"/);
    if (host) connectOrigins.add(new URL(host[1]).origin);
    if (script[2])
      hashes.add(
        `'sha256-${createHash("sha256").update(script[2]).digest("base64")}'`,
      );
  }
}
await writeFile(
  "out/.htaccess",
  buildHtaccess(buildCsp(hashes, { scriptOrigins, connectOrigins })),
);
await mkdir("out/licenses", { recursive: true });
for (const name of ["OFL-Figtree.txt"])
  await copyFile(`src/assets/fonts/${name}`, `out/licenses/${name}`);
await copyFile("LICENSE", "out/licenses/MIT.txt");
for (const [source, name] of [
  ["node_modules/next/license.md", "Next-MIT.txt"],
  ["node_modules/react/LICENSE", "React-MIT.txt"],
  ["node_modules/react-dom/LICENSE", "React-DOM-MIT.txt"],
])
  await copyFile(source, `out/licenses/${name}`);

// Accounts and pet API: the PHP sources plus the --no-dev Composer install.
// Without that install the export still builds (pages and e2e tests do not
// need PHP), but packaging and Git publishing refuse it.
for (const part of ["index.php", "lib", "migrations"])
  await cp(`api/${part}`, `out/api/${part}`, { recursive: true });
let apiNote = "API sources copied";
if (await stat("api/vendor-prod/autoload.php").catch(() => undefined)) {
  await cp("api/vendor-prod", "out/api/vendor", { recursive: true });
  apiNote += " with production dependencies";
} else
  console.warn(
    "API dependencies missing (run `npm run api:vendor`): this export cannot be packaged.",
  );
console.log(`${apiNote}.`);
console.log(
  `Static export ready: ${files.length} files, ${hashes.size} CSP script hashes, ${scriptOrigins.size} external script and ${connectOrigins.size} connect origins.`,
);
