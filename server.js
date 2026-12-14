/*
 * Backend simples do UP FEST — Pegue & Monte.
 * Sem dependências externas: usa apenas módulos nativos do Node.js.
 *
 * Rodar:
 *   node server.js
 *   Abra http://localhost:3000  (site)  e  http://localhost:3000/admin  (painel)
 *
 * Senha padrão do painel: upfest
 * Para trocar: defina a variável de ambiente ADMIN_PASSWORD antes de iniciar.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const DATA_FILE = path.join(DATA_DIR, 'catalog.json');
const IMAGES_DIR = path.join(ROOT, 'images');
const PORT = Number(process.env.PORT) || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'upfest';
const MAX_BODY = 16 * 1024 * 1024;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
};

function send(res, status, body, headers = {}) {
  const isBuffer = Buffer.isBuffer(body);
  res.writeHead(status, {
    'X-Content-Type-Options': 'nosniff',
    ...headers,
    ...(isBuffer ? { 'Content-Length': body.length } : {})
  });
  res.end(body);
}

function sendJSON(res, status, data) {
  send(res, status, JSON.stringify(data), {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
}

function readCatalog() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeCatalog(catalog) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DATA_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(catalog, null, 2), 'utf8');
  fs.renameSync(tmp, DATA_FILE);
}

function readBody(req, limit = MAX_BODY) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error('Corpo da requisição muito grande.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function authorized(req) {
  return req.headers['x-admin-password'] === ADMIN_PASSWORD;
}

function safeId(value) {
  const id = String(value || '').trim();
  return /^[a-zA-Z0-9_-]{1,80}$/.test(id) ? id : '';
}

function isPublicPath(rel) {
  return rel === '/index.html'
    || rel === '/admin.html'
    || rel === '/favicon.ico'
    || rel.startsWith('/images/')
    || rel.startsWith('/assets/');
}

function serveStatic(req, res, pathname) {
  let rel = pathname === '/' ? '/index.html' : pathname;
  if (rel === '/admin') rel = '/admin.html';
  if (!isPublicPath(rel)) return sendJSON(res, 404, { error: 'Arquivo não encontrado.' });
  const filePath = path.normalize(path.join(ROOT, decodeURIComponent(rel)));
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== ROOT) {
    return sendJSON(res, 403, { error: 'Acesso negado.' });
  }
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) return sendJSON(res, 404, { error: 'Arquivo não encontrado.' });
    const ext = path.extname(filePath).toLowerCase();
    const type = MIME[ext] || 'application/octet-stream';
    const cache = ext === '.html' || ext === '.json' ? 'no-store' : 'public, max-age=3600';
    res.writeHead(200, {
      'Content-Type': type,
      'Content-Length': stat.size,
      'Cache-Control': cache,
      'X-Content-Type-Options': 'nosniff'
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

function uploadPhoto(req, res) {
  if (!authorized(req)) return sendJSON(res, 401, { error: 'Senha incorreta.' });
  readBody(req).then(buffer => {
    let payload;
    try { payload = JSON.parse(buffer.toString('utf8')); }
    catch { return sendJSON(res, 400, { error: 'JSON inválido.' }); }

    const kind = payload.kind === 'kit' ? 'kit' : payload.kind === 'peca' ? 'peca' : '';
    const id = safeId(payload.id);
    if (!kind || !id) return sendJSON(res, 400, { error: 'Tipo ou ID inválido.' });

    const match = String(payload.dataUrl || '').match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i);
    if (!match) return sendJSON(res, 400, { error: 'Envie uma imagem PNG, JPG ou WEBP.' });
    const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
    const data = Buffer.from(match[2], 'base64');
    if (!data.length || data.length > 10 * 1024 * 1024) {
      return sendJSON(res, 400, { error: 'Imagem vazia ou maior que 10 MB.' });
    }

    const folder = kind === 'kit' ? path.join(IMAGES_DIR, 'kits') : path.join(IMAGES_DIR, 'pecas');
    fs.mkdirSync(folder, { recursive: true });

    // Remove versões antigas para o site encontrar a nova foto pela extensão correta.
    for (const oldExt of ['jpg', 'jpeg', 'png', 'webp']) {
      const oldFile = path.join(folder, `${id}.${oldExt}`);
      try { if (fs.existsSync(oldFile)) fs.unlinkSync(oldFile); } catch {}
    }

    const fileName = `${id}.${ext}`;
    const filePath = path.join(folder, fileName);
    fs.writeFileSync(filePath, data);

    const relative = `images/${kind === 'kit' ? 'kits' : 'pecas'}/${fileName}`;
    const catalog = readCatalog();
    const product = catalog.products.find(p => p.id === id);
    if (product) {
      product.photo = relative;
      product.photoVersion = Date.now();
      writeCatalog(catalog);
    }

    sendJSON(res, 200, { ok: true, photo: relative, version: product ? product.photoVersion : null });
  }).catch(err => sendJSON(res, 400, { error: err.message || 'Falha no upload.' }));
}

function handle(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  if (pathname === '/api/catalog') {
    if (req.method === 'GET') {
      try { return sendJSON(res, 200, readCatalog()); }
      catch (err) { return sendJSON(res, 500, { error: 'Não foi possível ler o catálogo.' }); }
    }
    if (req.method === 'PUT') {
      if (!authorized(req)) return sendJSON(res, 401, { error: 'Senha incorreta.' });
      return readBody(req).then(buffer => {
        const catalog = JSON.parse(buffer.toString('utf8'));
        if (!catalog || !Array.isArray(catalog.products)) {
          return sendJSON(res, 400, { error: 'Catálogo inválido.' });
        }
        catalog.settings = catalog.settings || {};
        catalog.products = catalog.products.map(p => ({
          ...p,
          id: safeId(p.id) || `item-${Date.now()}`,
          name: String(p.name || 'Item sem nome'),
          price: Math.max(0, Number(p.price) || 0),
          stock: Math.max(1, Number(p.stock) || 1)
        }));
        if (Array.isArray(catalog.doceiras)) {
          catalog.doceiras = catalog.doceiras.map((d, i) => {
            const max = Math.max(1, Number(d.max) || 1);
            const out = {
              ...d,
              id: safeId(d.id) || `doceira-${i + 1}`,
              label: String(d.label || d.name || 'Doceira'),
              detail: String(d.detail || ''),
              price: Math.max(0, Number(d.price) || 0),
              max
            };
            if (max > 1) out.qtyOptions = Array.isArray(d.qtyOptions) && d.qtyOptions.length ? d.qtyOptions.map(Number).filter(n => n >= 1 && n <= max) : Array.from({ length: max }, (_, k) => k + 1);
            else { out.fixedQty = 1; delete out.qtyOptions; }
            return out;
          });
        }
        if (Array.isArray(catalog.capas)) {
          catalog.capas = catalog.capas.map((c, i) => ({
            ...c,
            id: safeId(c.id) || `capa-${i + 1}`,
            name: String(c.name || c.label || 'Capa'),
            price: Math.max(0, Number(c.price) || 0),
            max: Math.max(1, Number(c.max) || 1),
            emoji: String(c.emoji || '??')
          }));
        }
        writeCatalog(catalog);
        sendJSON(res, 200, { ok: true, catalog });
      }).catch(err => sendJSON(res, 400, { error: err.message || 'Falha ao salvar.' }));
    }
    return sendJSON(res, 405, { error: 'Método não permitido.' });
  }

  if (pathname === '/api/login' && req.method === 'POST') {
    return readBody(req, 64 * 1024).then(buffer => {
      let payload = {};
      try { payload = JSON.parse(buffer.toString('utf8') || '{}'); } catch {}
      if (String(payload.password || '') !== ADMIN_PASSWORD) {
        return sendJSON(res, 401, { error: 'Senha incorreta.' });
      }
      sendJSON(res, 200, { ok: true });
    }).catch(() => sendJSON(res, 400, { error: 'Requisição inválida.' }));
  }

  if (pathname === '/api/upload' && req.method === 'POST') {
    return uploadPhoto(req, res);
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendJSON(res, 405, { error: 'Método não permitido.' });
  }
  serveStatic(req, res, pathname);
}

const server = http.createServer((req, res) => {
  try {
    handle(req, res);
  } catch (err) {
    if (!res.headersSent) sendJSON(res, 400, { error: 'Requisição inválida.' });
    else res.end();
  }
});

server.listen(PORT, () => {
  console.log(`UP FEST rodando em http://localhost:${PORT}`);
  console.log(`Painel: http://localhost:${PORT}/admin  (senha: ${ADMIN_PASSWORD})`);
});
