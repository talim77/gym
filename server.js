const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const store = require('./data/store');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

// Support both clean URLs and original Stitch relative paths
const ROUTE_ALIASES = {
  '/': 'index.html',
  '/gym-landing/IronPulseGymWebsite.html': 'index.html',
  '/IronPulseGymWebsite.html': 'index.html',
  '/admin': 'admin.html',
  '/admin-dashboard/GymAdminPanel.html': 'admin.html',
  '/GymAdminPanel.html': 'admin.html',
  '/admin-fee-dues/AdminFeeDues.html': 'admin-fee-dues.html',
  '/AdminFeeDues.html': 'admin-fee-dues.html',
  '/admin-analytics/AdminAnalytics.html': 'admin-analytics.html',
  '/AdminAnalytics.html': 'admin-analytics.html',
  '/admin-offers/AdminHolidayOffers.html': 'admin-offers.html',
  '/AdminHolidayOffers.html': 'admin-offers.html',
  '/free-trial': 'free-trial.html',
  '/join-membership': 'join-membership.html'
};

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Request body too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

async function handleApi(req, res, urlObj) {
  const pathname = urlObj.pathname;

  try {
    if (req.method === 'GET' && pathname === '/api/state') {
      return sendJson(res, 200, store.getState());
    }

    if (req.method === 'POST' && pathname === '/api/members') {
      const body = await readJsonBody(req);
      const result = store.addMember(body);
      return sendJson(res, 201, result);
    }

    const payMatch = pathname.match(/^\/api\/members\/([^/]+)\/pay$/);
    if (req.method === 'POST' && payMatch) {
      const result = store.markMemberPaid(payMatch[1]);
      return sendJson(res, 200, result);
    }

    const remindMatch = pathname.match(/^\/api\/members\/([^/]+)\/remind$/);
    if (req.method === 'POST' && remindMatch) {
      const result = store.sendReminder(remindMatch[1]);
      return sendJson(res, 200, result);
    }

    if (req.method === 'POST' && pathname === '/api/offers') {
      const body = await readJsonBody(req);
      const result = store.createOffer(body);
      return sendJson(res, 201, result);
    }

    const toggleOfferMatch = pathname.match(/^\/api\/offers\/([^/]+)\/toggle$/);
    if (req.method === 'POST' && toggleOfferMatch) {
      const result = store.toggleOffer(toggleOfferMatch[1]);
      return sendJson(res, 200, result);
    }

    if (req.method === 'POST' && pathname === '/api/promo/validate') {
      const body = await readJsonBody(req);
      const db = store.ensureDb();
      const result = store.evaluatePromo(db, body.code, body.planId);
      return sendJson(res, 200, result);
    }

    return sendJson(res, 404, { error: 'API route not found' });
  } catch (err) {
    return sendJson(res, 400, { error: err.message || 'Bad request' });
  }
}

function serveStatic(req, res, urlObj) {
  let reqPath = decodeURIComponent(urlObj.pathname);
  if (ROUTE_ALIASES[reqPath]) {
    reqPath = '/' + ROUTE_ALIASES[reqPath];
  }

  const safeRelative = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '').replace(/^[/\\]+/, '');
  let filePath = path.join(PUBLIC_DIR, safeRelative);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }

  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('404 Not Found');
  }

  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': mime });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (urlObj.pathname.startsWith('/api/')) {
    return handleApi(req, res, urlObj);
  }
  return serveStatic(req, res, urlObj);
});

store.ensureDb();
server.listen(PORT, () => {
  console.log(`IronPulse Fitness server running at http://localhost:${PORT}`);
});
