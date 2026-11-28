// Servidor mínimo: serve o site e repassa a "presença" de cada jogador dentro da sala.
const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
// aceita public/index.html ou index.html direto na raiz
const INDEX = [path.join(__dirname, 'public', 'index.html'), path.join(__dirname, 'index.html')]
  .find(p => fs.existsSync(p) && fs.statSync(p).size > 0) || path.join(__dirname, 'index.html');
const MAX_PER_ROOM = 20;

const server = http.createServer((req, res) => {
  if (req.url === '/health') { res.writeHead(200); return res.end('ok'); }
  if (req.url.split('?')[0] === '/' || req.url.startsWith('/index')) {
    return fs.readFile(INDEX, (err, data) => {
      if (err) { res.writeHead(500); return res.end('Arquivo public/index.html nao encontrado no servidor.'); }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(data);
    });
  }
  res.writeHead(404); res.end('not found');
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 8192 });
const rooms = new Map();
let seq = 0;

function broadcast(name) {
  const set = rooms.get(name);
  if (!set) return;
  const peers = [...set].map(c => ({ id: c.id, presence: c.pres }));
  const msg = JSON.stringify({ t: 'peers', peers });
  for (const c of set) if (c.readyState === 1) c.send(msg);
}

wss.on('connection', ws => {
  ws.id = 'p' + (++seq).toString(36) + Math.random().toString(36).slice(2, 6);
  ws.room = null; ws.pres = {}; ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });

  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === 'j' && !ws.room) {
      const name = String(m.room || '').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 20);
      if (!name) return;
      if (!rooms.has(name)) rooms.set(name, new Set());
      const set = rooms.get(name);
      if (set.size >= MAX_PER_ROOM) { ws.close(1013, 'sala cheia'); return; }
      ws.room = name; set.add(ws);
      ws.send(JSON.stringify({ t: 'hi', id: ws.id }));
      broadcast(name);
    } else if (m.t === 'p' && ws.room && m.p && typeof m.p === 'object' && !Array.isArray(m.p)) {
      ws.pres = m.p; broadcast(ws.room);
    }
  });

  ws.on('close', () => {
    const set = ws.room && rooms.get(ws.room);
    if (!set) return;
    set.delete(ws);
    if (set.size) broadcast(ws.room); else rooms.delete(ws.room);
  });
});

// mantém conexões vivas (proxies de hospedagem derrubam conexões ociosas)
setInterval(() => {
  for (const c of wss.clients) {
    if (!c.alive) { c.terminate(); continue; }
    c.alive = false; c.ping();
  }
}, 30000);

server.listen(PORT, () => console.log('Draft E7 rodando em http://localhost:' + PORT));
