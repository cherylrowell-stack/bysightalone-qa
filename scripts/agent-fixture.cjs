const http = require('node:http');
const html = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lightning local QA fixture</title><main><h1>Lightning local QA fixture</h1><button id="check">Run check</button><p role="status">Ready</p></main><script>document.querySelector("#check").onclick=()=>document.querySelector("[role=status]").textContent="Fixture check complete";</script></html>';
const server = http.createServer((req, res) => {
  if (req.url !== '/') { res.writeHead(404); return res.end('Not found'); }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(html);
});
server.listen(4173, '127.0.0.1', () => console.log('Local QA fixture: http://127.0.0.1:4173'));
