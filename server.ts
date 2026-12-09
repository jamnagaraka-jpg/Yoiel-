import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';

dotenv.config();

interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

interface InquiryReply {
  id: string;
  senderRole: 'owner' | 'visitor';
  senderName: string;
  text: string;
  createdAt: string;
}

interface StoredInquiry {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
  deliveryChannel: string;
  replies: InquiryReply[];
}

interface StoreData {
  users: StoredUser[];
  inquiries: StoredInquiry[];
  ownerCredentialHash: string | null;
}

interface SessionPayload {
  sub: string;
  role: 'visitor' | 'owner';
  name: string;
  email?: string;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  session?: SessionPayload;
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral fallback ensures server never relies on a hardcoded signing secret
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'yoiel-store.json');

const ownerStreamClients = new Set<Response>();

function ensureStore(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreData = {
      users: [],
      inquiries: [],
      ownerCredentialHash: null,
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      inquiries: Array.isArray(parsed.inquiries)
        ? parsed.inquiries.map((inq) => ({
            ...inq,
            replies: Array.isArray(inq.replies) ? inq.replies : [],
          }))
        : [],
      ownerCredentialHash:
        typeof parsed.ownerCredentialHash === 'string'
          ? parsed.ownerCredentialHash
          : null,
    };
  } catch {
    return { users: [], inquiries: [], ownerCredentialHash: null };
  }
}

function saveStore(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(plain: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const expected = Buffer.from(keyHex, 'hex');
    const derived = crypto.scryptSync(plain, salt, 64);
    if (expected.length !== derived.length) return false;
    return crypto.timingSafeEqual(expected, derived);
  } catch {
    return false;
  }
}

function timingSafeTextEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function signToken(payload: Omit<SessionPayload, 'exp'>, ttlSeconds = 60 * 60 * 24 * 7): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const body = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(body)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (!decoded || typeof decoded.exp !== 'number') return null;
    if (decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader !== 'string') return null;
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

function requireRole(role: 'visitor' | 'owner') {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const session = verifyToken(token);
    if (!session || session.role !== role) {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    req.session = session;
    next();
  };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
      return false;
    }
    if (net.isIP(host)) {
      if (
        host === '127.0.0.1' ||
        host === '::1' ||
        host.startsWith('10.') ||
        host.startsWith('192.168.') ||
        host.startsWith('169.254.') ||
        /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
      ) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

function broadcastToOwners(eventName: string, payload: unknown): void {
  const serialized = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of ownerStreamClients) {
    try {
      client.write(serialized);
    } catch {
      ownerStreamClients.delete(client);
    }
  }
}

async function dispatchExternalOwnerAlert(inquiry: StoredInquiry): Promise<string> {
  const channels: string[] = ['Owner Inbox'];

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const ownerEmail = process.env.OWNER_NOTIFICATION_EMAIL?.trim();
  if (resendKey && ownerEmail && isValidEmail(ownerEmail)) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'YOIEL Studio <onboarding@resend.dev>',
          to: [ownerEmail],
          subject: `New YOIEL Inquiry: ${inquiry.subject}`,
          text: [
            `A registered visitor sent a new message on YOIEL.`,
            ``,
            `From: ${inquiry.userName} (${inquiry.userEmail})`,
            `Topic: ${inquiry.subject}`,
            `Sent: ${inquiry.createdAt}`,
            ``,
            `Message:`,
            inquiry.message,
          ].join('\n'),
        }),
      });
      if (response.ok) {
        channels.push('Email Alert');
      }
    } catch {
      // Keep Owner Inbox delivery active even if optional email dispatch fails
    }
  }

  const webhookUrl = process.env.NOTIFY_WEBHOOK_URL?.trim();
  if (webhookUrl && isSafeWebhookUrl(webhookUrl)) {
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `New YOIEL message from ${inquiry.userName} (${inquiry.userEmail}) — ${inquiry.subject}: ${inquiry.message}`,
          inquiry,
        }),
      });
      if (response.ok) {
        channels.push('Webhook');
      }
    } catch {
      // Non-blocking
    }
  }

  return channels.join(' + ');
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Register a new visitor account
  app.post('/api/auth/register', (req, res) => {
    const { name, email, password } = (req.body ?? {}) as Record<string, unknown>;

    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
      res.status(400).json({ error: 'Please enter your full name (2–80 characters).' });
      return;
    }
    if (typeof email !== 'string' || !isValidEmail(email.trim().toLowerCase())) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const store = ensureStore();

    if (store.users.some((u) => u.email === cleanEmail)) {
      res.status(409).json({
        error: 'An account with this email already exists. Please sign in instead.',
      });
      return;
    }

    const user: StoredUser = {
      id: crypto.randomUUID(),
      name: cleanName,
      email: cleanEmail,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    store.users.push(user);
    saveStore(store);

    broadcastToOwners('visitor_registered', {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    });

    const token = signToken({
      sub: user.id,
      role: 'visitor',
      name: user.name,
      email: user.email,
    });

    res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email },
      inquiries: [],
    });
  });

  // Sign in an existing registered visitor
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = (req.body ?? {}) as Record<string, unknown>;

    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const store = ensureStore();
    const user = store.users.find((u) => u.email === cleanEmail);

    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signToken({
      sub: user.id,
      role: 'visitor',
      name: user.name,
      email: user.email,
    });

    const userInquiries = store.inquiries
      .filter((item) => item.userId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((item) => ({
        id: item.id,
        subject: item.subject,
        message: item.message,
        createdAt: item.createdAt,
        replies: item.replies ?? [],
      }));

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email },
      inquiries: userInquiries,
    });
  });

  // Fetch current visitor profile and their own sent messages
  app.get('/api/auth/me', requireRole('visitor'), (req: AuthenticatedRequest, res) => {
    const session = req.session!;
    const store = ensureStore();
    const user = store.users.find((u) => u.id === session.sub);
    if (!user) {
      res.status(401).json({ error: 'Account not found.' });
      return;
    }
    const userInquiries = store.inquiries
      .filter((item) => item.userId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((item) => ({
        id: item.id,
        subject: item.subject,
        message: item.message,
        createdAt: item.createdAt,
        replies: item.replies ?? [],
      }));

    res.json({
      user: { id: user.id, name: user.name, email: user.email },
      inquiries: userInquiries,
    });
  });

  // Fetch current visitor conversations (used for polling owner replies)
  app.get('/api/inquiries/mine', requireRole('visitor'), (req: AuthenticatedRequest, res) => {
    const session = req.session!;
    const store = ensureStore();
    const userInquiries = store.inquiries
      .filter((item) => item.userId === session.sub)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((item) => ({
        id: item.id,
        subject: item.subject,
        message: item.message,
        createdAt: item.createdAt,
        replies: item.replies ?? [],
      }));

    res.json({ inquiries: userInquiries });
  });

  // Registered visitor submits a message and triggers automatic owner notification
  app.post(
    '/api/inquiries',
    requireRole('visitor'),
    async (req: AuthenticatedRequest, res) => {
      const session = req.session!;
      const { subject, message } = (req.body ?? {}) as Record<string, unknown>;

      if (typeof message !== 'string' || message.trim().length < 6 || message.trim().length > 2000) {
        res.status(400).json({
          error: 'Please enter a message between 6 and 2000 characters.',
        });
        return;
      }

      const cleanSubject =
        typeof subject === 'string' && subject.trim().length > 0
          ? subject.trim().slice(0, 120)
          : 'General Project Inquiry';

      const store = ensureStore();
      const user = store.users.find((u) => u.id === session.sub);
      if (!user) {
        res.status(401).json({ error: 'Registered account required.' });
        return;
      }

      const newInquiry: StoredInquiry = {
        id: crypto.randomUUID(),
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        subject: cleanSubject,
        message: message.trim(),
        read: false,
        createdAt: new Date().toISOString(),
        deliveryChannel: 'Owner Inbox',
        replies: [],
      };

      newInquiry.deliveryChannel = await dispatchExternalOwnerAlert(newInquiry);
      store.inquiries.unshift(newInquiry);
      saveStore(store);

      broadcastToOwners('new_inquiry', newInquiry);

      res.status(201).json({
        inquiry: {
          id: newInquiry.id,
          subject: newInquiry.subject,
          message: newInquiry.message,
          createdAt: newInquiry.createdAt,
          replies: newInquiry.replies,
        },
        notified: true,
      });
    }
  );

  // Registered visitor replies to an existing conversation thread
  app.post(
    '/api/inquiries/:id/reply',
    requireRole('visitor'),
    (req: AuthenticatedRequest, res) => {
      const session = req.session!;
      const inquiryId = req.params.id;
      const { text } = (req.body ?? {}) as Record<string, unknown>;

      if (typeof text !== 'string' || text.trim().length < 2 || text.trim().length > 2000) {
        res.status(400).json({ error: 'Reply must be between 2 and 2000 characters.' });
        return;
      }

      const store = ensureStore();
      const found = store.inquiries.find(
        (i) => i.id === inquiryId && i.userId === session.sub
      );
      if (!found) {
        res.status(404).json({ error: 'Conversation not found.' });
        return;
      }

      const reply: InquiryReply = {
        id: crypto.randomUUID(),
        senderRole: 'visitor',
        senderName: found.userName,
        text: text.trim(),
        createdAt: new Date().toISOString(),
      };

      found.replies = [...(found.replies ?? []), reply];
      found.read = false;
      saveStore(store);

      broadcastToOwners('visitor_reply', {
        inquiryId: found.id,
        userName: found.userName,
        subject: found.subject,
        reply,
      });

      res.status(201).json({
        inquiry: {
          id: found.id,
          subject: found.subject,
          message: found.message,
          createdAt: found.createdAt,
          replies: found.replies,
        },
      });
    }
  );

  // Owner inbox status (never reveals secret values)
  app.get('/api/owner/status', (_req, res) => {
    const envPasscode = process.env.OWNER_ADMIN_PASSCODE?.trim();
    const store = ensureStore();
    res.json({
      envManaged: Boolean(envPasscode),
      requiresSetup: !envPasscode && !store.ownerCredentialHash,
    });
  });

  // One-time inline owner passcode claim when process.env.OWNER_ADMIN_PASSCODE is unset
  app.post('/api/owner/claim', (req, res) => {
    const envPasscode = process.env.OWNER_ADMIN_PASSCODE?.trim();
    const store = ensureStore();

    if (envPasscode || store.ownerCredentialHash) {
      res.status(409).json({
        error: 'Owner passcode is already configured. Please sign in.',
      });
      return;
    }

    const { passcode } = (req.body ?? {}) as Record<string, unknown>;
    if (typeof passcode !== 'string' || passcode.length < 8 || passcode.length > 128) {
      res.status(400).json({
        error: 'Passcode must be at least 8 characters.',
      });
      return;
    }

    store.ownerCredentialHash = hashPassword(passcode);
    saveStore(store);

    const token = signToken({
      sub: 'owner',
      role: 'owner',
      name: 'YOIEL Owner',
    });

    res.status(201).json({ token });
  });

  // Owner sign-in
  app.post('/api/owner/login', (req, res) => {
    const { passcode } = (req.body ?? {}) as Record<string, unknown>;
    if (typeof passcode !== 'string' || passcode.length === 0) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }

    const envPasscode = process.env.OWNER_ADMIN_PASSCODE?.trim();
    const store = ensureStore();

    let authorized = false;
    if (envPasscode) {
      authorized = timingSafeTextEqual(passcode, envPasscode);
    } else if (store.ownerCredentialHash) {
      authorized = verifyPassword(passcode, store.ownerCredentialHash);
    }

    if (!authorized) {
      res.status(401).json({ error: 'Incorrect owner passcode.' });
      return;
    }

    const token = signToken({
      sub: 'owner',
      role: 'owner',
      name: 'YOIEL Owner',
    });

    res.json({ token });
  });

  // Owner inquiry feed
  app.get('/api/owner/inquiries', requireRole('owner'), (_req, res) => {
    const store = ensureStore();
    const inquiries = [...store.inquiries].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    const unreadCount = inquiries.filter((i) => !i.read).length;

    res.json({
      inquiries,
      unreadCount,
      registeredVisitorsCount: store.users.length,
    });
  });

  // Mark an inquiry notification as read
  app.patch('/api/owner/inquiries/:id/read', requireRole('owner'), (req, res) => {
    const inquiryId = req.params.id;
    const store = ensureStore();
    const found = store.inquiries.find((i) => i.id === inquiryId);
    if (!found) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    found.read = true;
    saveStore(store);
    res.json({ ok: true, id: inquiryId });
  });

  // Owner sends a reply to a registered visitor inquiry
  app.post('/api/owner/inquiries/:id/reply', requireRole('owner'), async (req, res) => {
    const inquiryId = req.params.id;
    const { text } = (req.body ?? {}) as Record<string, unknown>;

    if (typeof text !== 'string' || text.trim().length < 2 || text.trim().length > 2000) {
      res.status(400).json({ error: 'Reply must be between 2 and 2000 characters.' });
      return;
    }

    const store = ensureStore();
    const found = store.inquiries.find((i) => i.id === inquiryId);
    if (!found) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }

    const reply: InquiryReply = {
      id: crypto.randomUUID(),
      senderRole: 'owner',
      senderName: 'YOIEL Studio',
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };

    found.replies = [...(found.replies ?? []), reply];
    found.read = true;
    saveStore(store);

    // Optionally email the visitor if RESEND_API_KEY is configured (no owner personal details leaked)
    const resendKey = process.env.RESEND_API_KEY?.trim();
    if (resendKey && isValidEmail(found.userEmail)) {
      try {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'YOIEL Studio <onboarding@resend.dev>',
            to: [found.userEmail],
            subject: `Reply from YOIEL: ${found.subject}`,
            text: `Hello ${found.userName},\n\nYOIEL Studio replied to your message:\n\n${reply.text}\n\nSign in on the YOIEL Contact page anytime to view or continue your conversation.`,
          }),
        });
      } catch {
        // Non-blocking optional email notification
      }
    }

    res.status(201).json({ inquiry: found, reply });
  });

  // Real-time owner SSE notification stream (protected via Authorization: Bearer)
  app.get('/api/owner/stream', requireRole('owner'), (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);
    ownerStreamClients.add(res);

    const heartbeat = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(heartbeat);
        ownerStreamClients.delete(res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      ownerStreamClients.delete(res);
    });
  });

  // Mount Vite dev middleware or production static assets
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`YOIEL server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start YOIEL server:', err);
  process.exit(1);
});
