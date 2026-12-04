const { createReadStream, promises: fs } = require('node:fs');
const { spawn } = require('node:child_process');
const http = require('node:http');
const path = require('node:path');
const imageAliases = require('./image-aliases.json');

const root = path.resolve(__dirname, '..');
const entry = '/beibaowuyu_title_16x9/index.html?play=1';
const port = Number(process.env.BEIBAOWUYU_PORT || 4173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.json': 'application/json'
};

const server = http.createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (pathname === '/') {
      res.writeHead(302, { Location: entry }).end();
      return;
    }
    const requestedFile = path.resolve(root, '.' + pathname);
    const relative = path.relative(root, requestedFile).split(path.sep).join('/');
    const contentType = types[path.extname(requestedFile)];
    if (!relative.startsWith('beibaowuyu_') || !contentType) {
      res.writeHead(404).end();
      return;
    }
    const file = Object.hasOwn(imageAliases, relative)
      ? path.resolve(root, imageAliases[relative])
      : requestedFile;
    const stat = await fs.stat(file);
    if (!stat.isFile()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stat.size
    });
    if (req.method === 'HEAD') res.end();
    else {
      const stream = createReadStream(file);
      stream.on('error', () => res.destroy());
      stream.pipe(res);
    }
  } catch {
    res.writeHead(404).end();
  }
});

server.listen(port, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${server.address().port}/`;
  console.log(`Backpack Story: ${url}`);
  if (process.platform === 'win32' && process.argv.includes('--open')) {
    const browser = spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], {
      windowsHide: true, stdio: 'ignore'
    });
    browser.on('error', () => console.log(`Open ${url} in a browser.`));
    browser.unref();
  }
});
