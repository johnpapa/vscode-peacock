// Serves docs/ under /vscode-peacock/, the path the published site uses. Anything outside
// that path is a 404, so links that only work from the root fail in the tests too.
const fs = require('fs');
const http = require('http');
const path = require('path');

const root = path.join(__dirname, '..', 'docs');
const base = '/vscode-peacock/';
const types = {
  '.css': 'text/css',
  '.gif': 'image/gif',
  '.html': 'text/html',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript',
  '.md': 'text/markdown',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

http
  .createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    const relative = decodeURIComponent(pathname.slice(base.length)) || 'index.html';
    const file = path.join(root, relative);
    const found =
      pathname.startsWith(base) &&
      file.startsWith(root + path.sep) &&
      fs.existsSync(file) &&
      fs.statSync(file).isFile();
    if (!found) {
      response.writeHead(404).end('Not found');
      return;
    }
    const type = types[path.extname(file).toLowerCase()] || 'application/octet-stream';
    response.writeHead(200, { 'Content-Type': type });
    fs.createReadStream(file).pipe(response);
  })
  .listen(4173, 'localhost');
