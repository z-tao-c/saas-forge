import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { randomUUID } from 'node:crypto';

type SmsMessage = {
  id: string;
  phoneNumber: string;
  code: string;
  template: string;
  signName?: string;
  receivedAt: string;
  raw: unknown;
};

type SmsPayload = {
  phoneNumber?: unknown;
  code?: unknown;
  template?: unknown;
  signName?: unknown;
};

const port = Number.parseInt(process.env.PORT ?? '3025', 10);
const maxMessages = Number.parseInt(process.env.SMS_SIMULATOR_MAX_MESSAGES ?? '100', 10);
const webhookToken = process.env.SMS_SIMULATOR_TOKEN;
const messages: SmsMessage[] = [];

const server = createServer(async (request, response) => {
  try {
    setCorsHeaders(response);

    if (request.method === 'OPTIONS') {
      response.writeHead(204);
      response.end();
      return;
    }

    const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`);

    if (request.method === 'GET' && url.pathname === '/health') {
      sendJson(response, 200, { ok: true });
      return;
    }

    if (request.method === 'GET' && url.pathname === '/') {
      sendHtml(response, renderHomePage());
      return;
    }

    if (request.method === 'GET' && url.pathname === '/messages') {
      sendJson(response, 200, { messages });
      return;
    }

    if (request.method === 'DELETE' && url.pathname === '/messages') {
      messages.splice(0, messages.length);
      sendJson(response, 200, { ok: true });
      return;
    }

    if (request.method === 'POST' && (url.pathname === '/sms' || url.pathname === '/webhook/sms')) {
      if (!isAuthorized(request)) {
        sendJson(response, 401, { error: 'Unauthorized' });
        return;
      }

      const payload = await readJsonBody<SmsPayload>(request);
      const message = createSmsMessage(payload);
      messages.unshift(message);

      if (messages.length > maxMessages) {
        messages.splice(maxMessages);
      }

      console.info(`[sms-simulator] ${message.phoneNumber}: ${message.code}`);
      sendJson(response, 200, { ok: true, message });
      return;
    }

    sendJson(response, 404, { error: 'Not found' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    sendJson(response, 500, { error: message });
  }
});

server.listen(port, () => {
  console.info(`[sms-simulator] listening on http://localhost:${port}`);
});

function createSmsMessage(payload: SmsPayload): SmsMessage {
  const phoneNumber = readRequiredString(payload.phoneNumber, 'phoneNumber');
  const code = readRequiredString(payload.code, 'code');
  const template = typeof payload.template === 'string' && payload.template ? payload.template : 'login';
  const signName = typeof payload.signName === 'string' && payload.signName ? payload.signName : undefined;

  return {
    id: randomUUID(),
    phoneNumber,
    code,
    template,
    ...(signName ? { signName } : {}),
    receivedAt: new Date().toISOString(),
    raw: payload,
  };
}

function readRequiredString(value: unknown, field: string) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${field} is required`);
  }

  return value.trim();
}

function isAuthorized(request: IncomingMessage) {
  if (!webhookToken) {
    return true;
  }

  return request.headers.authorization === `Bearer ${webhookToken}`;
}

function readJsonBody<T>(request: IncomingMessage): Promise<T> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];

    request.on('data', (chunk: Buffer) => {
      chunks.push(chunk);
    });

    request.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? (JSON.parse(raw) as T) : ({} as T));
      } catch (error) {
        reject(error);
      }
    });

    request.on('error', reject);
  });
}

function sendJson(response: ServerResponse, status: number, payload: unknown) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
  });
  response.end(JSON.stringify(payload));
}

function sendHtml(response: ServerResponse, html: string) {
  response.writeHead(200, {
    'content-type': 'text/html; charset=utf-8',
  });
  response.end(html);
}

function setCorsHeaders(response: ServerResponse) {
  response.setHeader('access-control-allow-origin', '*');
  response.setHeader('access-control-allow-methods', 'GET,POST,DELETE,OPTIONS');
  response.setHeader('access-control-allow-headers', 'content-type,authorization');
}

function renderHomePage() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>SaaS Forge SMS Simulator</title>
  <style>
    :root { color-scheme: dark; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    body { margin: 0; min-height: 100vh; background: #070914; color: #eef2ff; }
    main { margin: 0 auto; max-width: 980px; padding: 40px 20px; }
    header { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 24px; }
    h1 { margin: 0; font-size: 28px; letter-spacing: -0.02em; }
    p { color: rgba(238, 242, 255, 0.68); }
    button { border: 1px solid rgba(255,255,255,.14); border-radius: 12px; background: rgba(255,255,255,.06); color: #fff; padding: 10px 14px; cursor: pointer; }
    button:hover { background: rgba(255,255,255,.1); }
    .grid { display: grid; gap: 12px; }
    .message { border: 1px solid rgba(255,255,255,.1); border-radius: 16px; background: rgba(255,255,255,.045); padding: 16px; }
    .top { display: flex; justify-content: space-between; gap: 16px; margin-bottom: 12px; }
    .phone { font-weight: 700; }
    .code { display: inline-flex; border-radius: 12px; background: rgba(99,102,241,.22); padding: 8px 12px; font-size: 24px; font-weight: 800; letter-spacing: .18em; }
    .meta { color: rgba(238, 242, 255, 0.52); font-size: 13px; }
    .empty { border: 1px dashed rgba(255,255,255,.16); border-radius: 16px; padding: 32px; text-align: center; }
  </style>
</head>
<body>
  <main>
    <header>
      <div>
        <h1>SaaS Forge SMS Simulator</h1>
        <p>POST <code>/sms</code> with <code>{ phoneNumber, code }</code>. Messages refresh automatically.</p>
      </div>
      <button id="clear">Clear</button>
    </header>
    <section id="messages" class="grid"></section>
  </main>
  <script>
    async function loadMessages() {
      const res = await fetch('/messages');
      const data = await res.json();
      const root = document.getElementById('messages');
      const messages = data.messages || [];
      root.innerHTML = messages.length ? messages.map(renderMessage).join('') : '<div class="empty">No SMS messages yet.</div>';
    }
    function renderMessage(message) {
      return '<article class="message">' +
        '<div class="top"><div><div class="phone">' + escapeHtml(message.phoneNumber) + '</div><div class="meta">' + escapeHtml(message.template) + ' · ' + new Date(message.receivedAt).toLocaleString() + '</div></div>' +
        '<div class="code">' + escapeHtml(message.code) + '</div></div>' +
        (message.signName ? '<div class="meta">Sign: ' + escapeHtml(message.signName) + '</div>' : '') +
        '</article>';
    }
    function escapeHtml(value) {
      return String(value).replace(/[&<>"']/g, function(char) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
      });
    }
    document.getElementById('clear').addEventListener('click', async function() {
      await fetch('/messages', { method: 'DELETE' });
      await loadMessages();
    });
    loadMessages();
    setInterval(loadMessages, 1500);
  </script>
</body>
</html>`;
}
