import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url));
// Width and height from the PNG header.
const size = async (path) => {
  const png = await read(path);
  return `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
};

test("home screen metadata is complete and reaches the published site", async () => {
  const manifest = JSON.parse(await read("web/pwa/manifest.webmanifest"));
  const html = String(await read("web/index.html"));
  assert.equal(manifest.display, "standalone");
  for (const icon of manifest.icons) assert.equal(await size(`web/pwa${icon.src}`), icon.sizes);
  assert.ok(manifest.icons.some((icon) => icon.purpose === "maskable"));
  assert.equal(await size("web/pwa/apple-touch-icon.png"), "180x180");
  assert.match(html, /rel="manifest" href="\/manifest\.webmanifest"/);
  assert.match(html, /rel="apple-touch-icon"[^>]+href="\/apple-touch-icon\.png"/);
  // web/public is wiped on every build, so the copy step is what ships these files.
  assert.match(String(await read("scripts/prepare.mjs")), /cp\("web\/pwa", "web\/public"/);
});
