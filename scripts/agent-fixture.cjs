const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const fixtureDir = path.join(__dirname, '..', 'agent-fixtures');
const html = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lightning local QA fixture</title><main><h1>Lightning local QA fixture</h1><button id="check">Run check</button><p role="status">Ready</p></main><script>document.querySelector("#check").onclick=()=>document.querySelector("[role=status]").textContent="Fixture check complete";</script></html>';
const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end('Method not allowed'); }
  const url = new URL(req.url, 'http://127.0.0.1:4173');
  if (url.pathname === '/network-fixture/' || url.pathname === '/network-fixture/app.js') {
    const isHtml = url.pathname.endsWith('/');
    res.writeHead(200, { 'Content-Type': isHtml ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(fs.readFileSync(path.join(fixtureDir, isHtml ? 'network.html' : 'network.js')));
  }
  if (url.pathname === '/network-fixture/api/items') {
    const query = url.searchParams.get('query');
    if (!['alpha','beta'].includes(query)) { res.writeHead(400); return res.end('Invalid fixture query'); }
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ items: [query + ' one', query + ' two'] }));
  }
  if (req.url !== '/') { res.writeHead(404); return res.end('Not found'); }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(html);
});
server.listen(4173, '127.0.0.1', () => console.log('Local QA fixture: http://127.0.0.1:4173'));
