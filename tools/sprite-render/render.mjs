// Renders a 3D model (procedural name or .glb/.gltf path) to a transparent PNG sprite.
// Usage: node tools/sprite-render/render.mjs <model> <output.png> [size] [frameRadius]
// frameRadius fixes the camera frame so several poses of one model share the same scale.
// Requires Playwright with Chromium available.
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const [model, output, sizeArg, frameArg] = process.argv.slice(2);
if (!model || !output) {
  console.error('Usage: node tools/sprite-render/render.mjs <model> <output.png> [size]');
  process.exit(1);
}
const root = resolve('.');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  const path = req.url === '/' ? '/tools/sprite-render/render.html' : decodeURIComponent(req.url.split('?')[0]);
  const file = resolve(join(root, path));
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  try {
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
}).listen(0);
const { port } = server.address();

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage();
  page.on('pageerror', (error) => console.error(error));
  await page.goto(`http://localhost:${port}/tools/sprite-render/render.html`);
  await page.waitForFunction(() => window.ready);
  const modelUrl = model.endsWith('.glb') || model.endsWith('.gltf') ? `/${model}` : model;
  const dataUrl = await page.evaluate((args) => window.renderSprite(args), { model: modelUrl, size: Number(sizeArg ?? 256), frameRadius: frameArg ? Number(frameArg) : undefined });
  await writeFile(output, Buffer.from(dataUrl.split(',')[1], 'base64'));
  console.log(`Wrote ${output}`);
} finally {
  await browser.close();
  server.close();
}
