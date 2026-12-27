const http = require('node:http');
const fs = require('node:fs');
const { readDraftContract } = require('../../qa-helpers/artwork-draft.cjs');
const contract = readDraftContract();
const target = new URL(contract.target);
const bytes = fs.readFileSync(contract.file);
const host = target.hostname.replace(/^\[|\]$/g, '');
const server = http.createServer((request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' });
    return response.end();
  }
  if (!['/', '/index.html'].includes(new URL(request.url, contract.target).pathname)) {
    response.writeHead(404, { 'Content-Type': 'text/plain' });
    return response.end('Not found');
  }
  response.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': bytes.length,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(request.method === 'HEAD' ? undefined : bytes);
});
server.listen(Number(target.port), host, () => console.log('Serving checksum-verified artwork draft on loopback only.'));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => process.exit(0)));
