'use strict';

const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const { sendHtml, sendJson, sendText, readBody, parseQuery } = require('./lib/http-utils');
const { validate } = require('./lib/validate');
const { calculate } = require('./lib/calculator');
const storage = require('./lib/storage');
const views = require('./lib/views');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

const ERROR_NAMES = {
  400: 'BadRequest',
  404: 'NotFound',
  405: 'MethodNotAllowed',
  413: 'PayloadTooLarge',
  500: 'InternalServerError',
};

function sendError(res, pathname, status, message, headers = {}) {
  if (pathname.startsWith('/api/')) {
    return sendJson(res, status, { error: ERROR_NAMES[status] || 'Error', message }, headers);
  }
  return sendHtml(res, status, views.errorPage(status, message), headers);
}

function loadTemplate() {
  return fs.readFile(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
}

function toCsv(items) {
  const header = [
    'id',
    'totalSessions',
    'attendedSessions',
    'excusedAbsences',
    'attendancePercent',
    'status',
    'canMissMore',
    'createdAt',
  ];
  const rows = items.map((e) =>
    [
      e.id,
      e.input.totalSessions,
      e.input.attendedSessions,
      e.input.excusedAbsences,
      e.result.attendancePercent,
      e.result.status,
      e.result.canMissMore,
      e.createdAt,
    ].join(',')
  );
  return [header.join(','), ...rows].join('\n') + '\n';
}

async function handleIndex(req, res) {
  const template = await loadTemplate();
  sendHtml(res, 200, views.renderForm(template, {}, {}));
}

async function handleStyle(req, res) {
  const css = await fs.readFile(path.join(PUBLIC_DIR, 'style.css'), 'utf8');
  sendText(res, 200, css, 'text/css; charset=utf-8');
}

async function handleCalculatePost(req, res, url) {
  let body;
  try {
    body = await readBody(req);
  } catch (err) {
    if (err.code === 'BODY_TOO_LARGE') {
      return sendError(res, url.pathname, 413, 'Request body must not exceed 10 KB', {
        Connection: 'close',
      });
    }
    throw err;
  }

  const raw = parseQuery(body);
  const { ok, values, errors } = validate(raw);

  if (!ok) {
    const template = await loadTemplate();
    return sendHtml(res, 400, views.renderForm(template, raw, errors));
  }

  const result = calculate(values);
  await storage.addEntry(values, result);
  const history = await storage.getHistory(10);
  sendHtml(res, 200, views.resultPage(values, result, history));
}

async function handleApiCalculate(req, res, url) {
  const raw = parseQuery(url.searchParams);
  const { ok, values, errors } = validate(raw);

  if (!ok) {
    return sendJson(res, 400, { error: 'ValidationError', details: errors });
  }

  const result = calculate(values);
  const entry = await storage.addEntry(values, result);
  sendJson(res, 200, { input: values, result, calculatedAt: entry.createdAt });
}

async function handleApiHistoryGet(req, res, url) {
  let limit = 20;
  if (url.searchParams.has('limit')) {
    const text = url.searchParams.get('limit').trim();
    const n = /^\d+$/.test(text) ? Number(text) : NaN;
    if (!(n >= 1 && n <= 100)) {
      return sendJson(res, 400, {
        error: 'ValidationError',
        details: { limit: 'Limit must be a whole number between 1 and 100' },
      });
    }
    limit = n;
  }
  const items = await storage.getHistory(limit);
  sendJson(res, 200, items);
}

async function handleApiHistoryDelete(req, res) {
  await storage.clearHistory();
  res.writeHead(204);
  res.end();
}

async function handleApiHistoryCsv(req, res) {
  const items = await storage.getHistory(Infinity);
  sendText(res, 200, toCsv(items), 'text/csv; charset=utf-8', {
    'Content-Disposition': 'attachment; filename="history.csv"',
  });
}

async function handleAbout(req, res) {
  sendHtml(res, 200, views.aboutPage());
}

const routes = new Map([
  ['GET /', handleIndex],
  ['GET /style.css', handleStyle],
  ['POST /calculate', handleCalculatePost],
  ['GET /api/calculate', handleApiCalculate],
  ['GET /api/history', handleApiHistoryGet],
  ['DELETE /api/history', handleApiHistoryDelete],
  ['GET /api/history.csv', handleApiHistoryCsv],
  ['GET /about', handleAbout],
]);

function allowedMethods(pathname) {
  return [...routes.keys()]
    .filter((key) => key.slice(key.indexOf(' ') + 1) === pathname)
    .map((key) => key.slice(0, key.indexOf(' ')));
}

const server = http.createServer(async (req, res) => {
  const started = process.hrtime.bigint();
  const logPath = req.url.split('?')[0];

  res.on('finish', () => {
    const ms = Number(process.hrtime.bigint() - started) / 1e6;
    console.log(`${new Date().toISOString()} ${req.method} ${logPath} ${res.statusCode} ${ms.toFixed(1)}ms`);
  });

  let url;
  try {
    url = new URL(req.url, 'http://localhost');
  } catch {
    return sendError(res, logPath, 400, 'Bad request URL');
  }

  try {
    const handler = routes.get(`${req.method} ${url.pathname}`);
    if (handler) {
      await handler(req, res, url);
      return;
    }

    const allowed = allowedMethods(url.pathname);
    if (allowed.length > 0) {
      return sendError(res, url.pathname, 405, 'Method Not Allowed', { Allow: allowed.join(', ') });
    }
    return sendError(res, url.pathname, 404, 'Page not found');
  } catch (err) {
    console.error(err);
    if (!res.headersSent) {
      sendError(res, url.pathname, 500, 'Internal Server Error');
    } else if (!res.writableEnded) {
      res.end();
    }
  }
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});