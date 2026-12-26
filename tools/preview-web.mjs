import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/data-mining.js': ['data-mining.js', 'text/javascript; charset=utf-8'],
  '/data-mining-review.html': ['data-mining-review.html', 'text/html; charset=utf-8'],
  '/data-mining-review.js': ['data-mining-review.js', 'text/javascript; charset=utf-8'],
  '/data-mining.json': ['data-mining.json', 'application/json; charset=utf-8'],
  '/questions.json': ['questions.json', 'application/json; charset=utf-8'],
  '/icon.svg': ['icon.svg', 'image/svg+xml'],
};
const staticAssets = [
  [/^\/data-mining-figures\/[a-z-]+\.png$/, 'image/png'],
  [/^\/data-mining-slides\/[a-z-]+\.pdf$/, 'application/pdf'],
];
const port = Number(process.env.PORT ?? 4173);

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const assetType = staticAssets.find(([pattern]) => pattern.test(pathname))?.[1];
  const asset = Object.hasOwn(files, pathname)
    ? files[pathname]
    : assetType
      ? [pathname.slice(1), assetType]
      : undefined;
  if (!asset) {
    response.writeHead(404).end();
    return;
  }
  const [file, contentType] = asset;
  try {
    const body = await readFile(new URL(`../dist/${file}`, import.meta.url));
    response.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-store' }).end(body);
  } catch (error) {
    response.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
  }
}).listen(port, '127.0.0.1', () => console.log(`Mở http://127.0.0.1:${port}`));
