import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';

interface ServerUserRecord {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  titlePrefix?: 'mr' | 'mrs' | 'military_rank';
  email: string;
  role: string;
  roleTitleArabic: string;
  militaryRank?: string;
  militaryId?: string;
  unit?: string;
  department?: string;
  clearanceLevel?: string;
  securityClearance?: string;
  phone: string;
  avatar: string;
  assignedVehiclesCount?: number;
  assignedVehicleId?: string;
  status?: 'active' | 'inactive';
  passwordHash: string | null;
}

interface OtpRecord {
  key: string;
  userId: string;
  email: string;
  militaryId?: string;
  otpHash: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
}

interface AuthenticatedRequest extends Request {
  authUser?: { sub: string; role: string };
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(process.cwd(), '.data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const OTP_SECRET = process.env.OTP_SECRET || SESSION_SECRET;
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_OTP_ATTEMPTS = 5;

const pendingOtps = new Map<string, OtpRecord>();

const RANK_ROLE_MAP: Record<string, { role: string; label: string; clearance: string }> = {
  'لواء': { role: 'fleet_commander', label: 'قائد الأسطول', clearance: 'TOP_SECRET' },
  'عميد': { role: 'fleet_commander', label: 'قائد الأسطول', clearance: 'TOP_SECRET' },
  'عقيد': { role: 'fleet_commander', label: 'قائد الأسطول', clearance: 'TOP_SECRET' },
  'مقدم': { role: 'fleet_commander', label: 'قائد الأسطول', clearance: 'TOP_SECRET' },
  'رائد': { role: 'fleet_commander', label: 'قائد الأسطول', clearance: 'TOP_SECRET' },
  'نقيب': { role: 'operations_officer', label: 'مسؤول عمليات', clearance: 'SECRET' },
  'ملازم أول': { role: 'operations_officer', label: 'مسؤول عمليات', clearance: 'SECRET' },
  'ملازم': { role: 'operations_officer', label: 'مسؤول عمليات', clearance: 'SECRET' },
  'مساعد أول': { role: 'maintenance_tech', label: 'فني صيانة عسكري', clearance: 'CONFIDENTIAL' },
  'مساعد': { role: 'maintenance_tech', label: 'فني صيانة عسكري', clearance: 'CONFIDENTIAL' },
  'رئيس رقيب': { role: 'maintenance_tech', label: 'فني صيانة عسكري', clearance: 'CONFIDENTIAL' },
  'رئيس رقباء': { role: 'maintenance_tech', label: 'فني صيانة عسكري', clearance: 'CONFIDENTIAL' },
  'رقيب أول': { role: 'maintenance_tech', label: 'فني صيانة عسكري', clearance: 'CONFIDENTIAL' },
  'رقيب': { role: 'maintenance_tech', label: 'فني صيانة عسكري', clearance: 'CONFIDENTIAL' },
  'وكيل رقيب': { role: 'maintenance_tech', label: 'فني صيانة عسكري', clearance: 'CONFIDENTIAL' },
  'عريف أول': { role: 'military_driver', label: 'سائق عسكري', clearance: 'RESTRICTED' },
  'عريف': { role: 'military_driver', label: 'سائق عسكري', clearance: 'RESTRICTED' },
  'جندي أول': { role: 'military_driver', label: 'سائق عسكري', clearance: 'RESTRICTED' },
  'جندي': { role: 'military_driver', label: 'سائق عسكري', clearance: 'RESTRICTED' },
};

const ROLE_META_MAP: Record<string, { label: string; clearance: string }> = {
  fleet_commander: { label: 'قائد الأسطول', clearance: 'TOP_SECRET' },
  system_admin: { label: 'قائد الأسطول', clearance: 'TOP_SECRET' },
  operations_officer: { label: 'مسؤول عمليات', clearance: 'SECRET' },
  maintenance_tech: { label: 'فني صيانة عسكري', clearance: 'CONFIDENTIAL' },
  military_driver: { label: 'سائق عسكري', clearance: 'RESTRICTED' },
};

function createInitialsAvatar(name: string): string {
  const cleaned = name.replace(/\//g, ' ').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0][0] || ''}${parts[1][0] || ''}`
      : (parts[0] || 'م').slice(0, 2);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="#064e3b"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ecfdf5" font-family="Cairo, Tajawal, sans-serif" font-size="44" font-weight="700">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const SEEDED_DIRECTORY: ServerUserRecord[] = [
  {
    id: 'u-1',
    name: 'اللواء / عبد الحكيم بلقاسم',
    email: 'belkacem.a@mdn.dz',
    role: 'fleet_commander',
    roleTitleArabic: 'قائد الأسطول والعتاد المركزي',
    militaryRank: 'لواء',
    militaryId: 'DZ-109942',
    unit: 'الناحية العسكرية الأولى - لواء الإسناد والعتاد',
    clearanceLevel: 'TOP_SECRET',
    securityClearance: 'TOP_SECRET',
    phone: '+213 550 12 34 56',
    avatar: createInitialsAvatar('عبد الحكيم بلقاسم'),
    assignedVehiclesCount: 64,
    status: 'active',
    passwordHash: null,
  },
  {
    id: 'u-2',
    name: 'العقيد / مراد بوزيان',
    email: 'bouziane.m@mdn.dz',
    role: 'fleet_commander',
    roleTitleArabic: 'نائب قائد الفوج اللوجستي',
    militaryRank: 'عقيد',
    militaryId: 'DZ-204819',
    unit: 'الفوج 52 للنقل التكتيكي والإمداد',
    clearanceLevel: 'TOP_SECRET',
    securityClearance: 'TOP_SECRET',
    phone: '+213 661 98 76 54',
    avatar: createInitialsAvatar('مراد بوزيان'),
    assignedVehiclesCount: 38,
    status: 'active',
    passwordHash: null,
  },
  {
    id: 'u-3',
    name: 'النقيب / سليم لعريبي',
    email: 'laribi.s@mdn.dz',
    role: 'operations_officer',
    roleTitleArabic: 'مسؤول العمليات والتحركات التكتيكية',
    militaryRank: 'نقيب',
    militaryId: 'DZ-310492',
    unit: 'غرفة العمليات المشتركة والسيطرة',
    clearanceLevel: 'SECRET',
    securityClearance: 'SECRET',
    phone: '+213 770 44 55 66',
    avatar: createInitialsAvatar('سليم لعريبي'),
    assignedVehiclesCount: 22,
    status: 'active',
    passwordHash: null,
  },
  {
    id: 'u-4',
    name: 'المساعد أول / عمار خيدر',
    email: 'kheider.a@mdn.dz',
    role: 'maintenance_tech',
    roleTitleArabic: 'رئيس ورشة الفحص والصيانة الميدانية',
    militaryRank: 'مساعد أول',
    militaryId: 'DZ-481920',
    unit: 'المديرية المركزية للعتاد - ورشة بوفاريك',
    clearanceLevel: 'CONFIDENTIAL',
    securityClearance: 'CONFIDENTIAL',
    phone: '+213 552 33 44 55',
    avatar: createInitialsAvatar('عمار خيدر'),
    assignedVehiclesCount: 18,
    status: 'active',
    passwordHash: null,
  },
  {
    id: 'u-5',
    name: 'الرقيب / رضوان بن عيسى',
    email: 'beneissa.r@mdn.dz',
    role: 'maintenance_tech',
    roleTitleArabic: 'فني ميكانيك وهيدروليك عسكري',
    militaryRank: 'رقيب',
    militaryId: 'DZ-551029',
    unit: 'ورشة الصيانة السريعة - الناحية 1',
    clearanceLevel: 'CONFIDENTIAL',
    securityClearance: 'CONFIDENTIAL',
    phone: '+213 664 22 11 00',
    avatar: createInitialsAvatar('رضوان بن عيسى'),
    assignedVehiclesCount: 8,
    status: 'active',
    passwordHash: null,
  },
  {
    id: 'u-6',
    name: 'العريف الأول / ياسين شريف',
    email: 'cherif.y@mdn.dz',
    role: 'military_driver',
    roleTitleArabic: 'سائق شاحنات وناقلات ثقيلة',
    militaryRank: 'عريف أول',
    militaryId: 'DZ-692811',
    unit: 'كتيبة النقل التكتيكي والإسناد الميداني',
    clearanceLevel: 'RESTRICTED',
    securityClearance: 'RESTRICTED',
    phone: '+213 771 88 99 00',
    avatar: createInitialsAvatar('ياسين شريف'),
    assignedVehiclesCount: 1,
    assignedVehicleId: 'v-1',
    status: 'active',
    passwordHash: null,
  },
];

let inMemoryUsersCache: ServerUserRecord[] | null = null;

function ensureStoreExists(): ServerUserRecord[] {
  if (inMemoryUsersCache) {
    return [...inMemoryUsersCache];
  }
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, JSON.stringify(SEEDED_DIRECTORY, null, 2), 'utf-8');
      inMemoryUsersCache = [...SEEDED_DIRECTORY];
      return [...inMemoryUsersCache];
    }
    const raw = fs.readFileSync(USERS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    inMemoryUsersCache = Array.isArray(parsed) ? parsed : [...SEEDED_DIRECTORY];
    return [...inMemoryUsersCache];
  } catch (err) {
    console.error('Failed to read or initialize users store on disk, using in-memory store:', err);
    inMemoryUsersCache = [...SEEDED_DIRECTORY];
    return [...inMemoryUsersCache];
  }
}

function saveUsersStore(users: ServerUserRecord[]): void {
  inMemoryUsersCache = [...users];
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist users store to disk (kept in memory):', err);
  }
}

function sanitizeUser(user: ServerUserRecord) {
  const { passwordHash: _removed, ...publicUser } = user;
  return publicUser;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string | null): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, expectedHex] = storedHash.split(':');
  if (!salt || !expectedHex) return false;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

function signSessionToken(userId: string, role: string): string {
  const payloadObj = {
    sub: userId,
    role,
    exp: Date.now() + 24 * 60 * 60 * 1000,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${signature}`;
}

function verifySessionToken(token: string): { sub: string; role: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8'));
    if (!parsed?.sub || !parsed?.exp || Date.now() > Number(parsed.exp)) {
      return null;
    }
    return { sub: String(parsed.sub), role: String(parsed.role || 'military_driver') };
  } catch {
    return null;
  }
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, error: 'مصادقة مطلوبة' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const claims = verifySessionToken(token);
  if (!claims) {
    res.status(401).json({ success: false, error: 'جلسة غير صالحة أو منتهية' });
    return;
  }
  req.authUser = claims;
  next();
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  if (local.length <= 2) return `${local[0] || '*'}***@${domain}`;
  return `${local.slice(0, 2)}***${local.slice(-1)}@${domain}`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getEmailProvider(): 'resend' | 'smtp' | null {
  if (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim()) {
    return 'resend';
  }
  if (
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS
  ) {
    return 'smtp';
  }
  return null;
}

class ResendDeliveryError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

async function sendOtpEmail(toEmail: string, recipientName: string, otpCode: string): Promise<void> {
  const provider = getEmailProvider();
  if (!provider) {
    throw new Error('EMAIL_PROVIDER_NOT_CONFIGURED');
  }

  const safeName = escapeHtml(recipientName);
  const subject = 'رمز التحقق لإعادة تعيين كلمة المرور - نظام إدارة الأسطول والمركبات';
  const text = [
    `مرحباً ${recipientName}،`,
    '',
    `رمز التحقق الخاص بإعادة تعيين كلمة المرور لحسابك في نظام إدارة الأسطول والمركبات هو: ${otpCode}`,
    '',
    'صلاحية هذا الرمز 10 دقائق فقط. إذا لم تطلب إعادة تعيين كلمة المرور، يرجى تجاهل هذه الرسالة.',
  ].join('\n');

  const html = `
    <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; background-color: #0a0a0b; color: #e4e4e7; padding: 32px; border-radius: 12px;">
      <div style="max-width: 520px; margin: 0 auto; background-color: #121214; border: 1px solid #27272a; border-radius: 14px; padding: 28px;">
        <h2 style="margin: 0 0 12px; color: #34d399; font-size: 20px;">نظام إدارة الأسطول والمركبات</h2>
        <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.7; color: #e4e4e7;">
          مرحباً <strong>${safeName}</strong>،
        </p>
        <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.7; color: #a1a1aa;">
          تلقينا طلباً لإعادة تعيين كلمة المرور الخاصة بحسابك. يرجى استخدام رمز التحقق التالي لإتمام العملية:
        </p>
        <div style="background-color: #18181b; border: 1px solid #064e3b; border-radius: 10px; padding: 18px; text-align: center; margin-bottom: 18px;">
          <span style="font-family: monospace; font-size: 30px; font-weight: 700; letter-spacing: 8px; color: #ffffff;">${otpCode}</span>
        </div>
        <p style="margin: 0; font-size: 12px; color: #71717a; line-height: 1.6;">
          صلاحية الرمز <strong>10 دقائق</strong> فقط. إذا لم تقم بهذا الطلب، يرجى تجاهل هذه الرسالة وعدم مشاركة الرمز مع أي طرف.
        </p>
      </div>
    </div>
  `;

  if (provider === 'resend') {
    const from = process.env.EMAIL_FROM || process.env.SMTP_FROM || 'Fleet Auth <onboarding@resend.dev>';
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [toEmail],
        subject,
        html,
        text,
      }),
    });
    if (!response.ok) {
      const errBody = await response.json().catch(() => null) as { message?: string; name?: string } | null;
      const resendMsg = errBody?.message || (await response.text().catch(() => '')) || `HTTP ${response.status}`;
      throw new ResendDeliveryError(response.status, resendMsg);
    }
    return;
  }

  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpSecure = process.env.SMTP_SECURE === 'true' || smtpPort === 465;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: smtpPort,
    secure: smtpSecure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const from = process.env.SMTP_FROM || process.env.EMAIL_FROM || process.env.SMTP_USER;
  await transporter.sendMail({
    from,
    to: toEmail,
    subject,
    text,
    html,
  });
}

function hashOtp(userId: string, otpCode: string): string {
  return crypto
    .createHmac('sha256', OTP_SECRET)
    .update(`${userId}:${otpCode}`)
    .digest('hex');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', emailConfigured: Boolean(getEmailProvider()) });
  });

  // Register new user
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const {
      titlePrefix,
      militaryRank,
      role,
      firstName,
      lastName,
      email,
      phone,
      password,
    } = req.body || {};

    const cleanFirst = typeof firstName === 'string' ? firstName.trim() : '';
    const cleanLast = typeof lastName === 'string' ? lastName.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPhoneDigits = typeof phone === 'string' ? phone.replace(/\D/g, '').replace(/^0+/, '') : '';
    const rawPassword = typeof password === 'string' ? password : '';

    if (!cleanFirst || !cleanLast || !cleanEmail || !cleanPhoneDigits || rawPassword.length < 6) {
      res.status(400).json({
        success: false,
        error: 'يرجى تعبئة جميع الحقول الإلزامية والتأكد من أن كلمة المرور لا تقل عن 6 أحرف',
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      res.status(400).json({ success: false, error: 'صيغة البريد الإلكتروني غير صحيحة' });
      return;
    }

    const users = ensureStoreExists();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      res.status(409).json({
        success: false,
        error: 'هذا البريد الإلكتروني مسجل مسبقاً، يمكنك تسجيل الدخول مباشرة',
      });
      return;
    }

    const cleanRank =
      typeof militaryRank === 'string' && militaryRank.trim() ? militaryRank.trim() : undefined;
    const rankInfo = cleanRank ? RANK_ROLE_MAP[cleanRank] : undefined;

    const assignedRole =
      typeof role === 'string' && ROLE_META_MAP[role]
        ? role
        : rankInfo
        ? rankInfo.role
        : 'operations_officer';

    const roleMeta = ROLE_META_MAP[assignedRole] || ROLE_META_MAP.operations_officer;
    const generatedId = `DZ-${crypto.randomInt(100000, 1000000)}`;
    const prefixVal: 'mr' | 'mrs' | 'military_rank' =
      cleanRank || titlePrefix === 'military_rank'
        ? 'military_rank'
        : titlePrefix === 'mrs'
        ? 'mrs'
        : 'mr';

    const displayName = cleanRank
      ? `${cleanRank} / ${cleanFirst} ${cleanLast}`
      : `${prefixVal === 'mrs' ? 'السيدة' : 'السيد'} ${cleanFirst} ${cleanLast}`;

    const newUser: ServerUserRecord = {
      id: `u-${Date.now()}`,
      name: displayName,
      firstName: cleanFirst,
      lastName: cleanLast,
      titlePrefix: prefixVal,
      email: cleanEmail,
      role: assignedRole,
      roleTitleArabic: roleMeta.label,
      militaryRank: cleanRank,
      militaryId: generatedId,
      unit: 'قيادة الأسطول والعمليات - الناحية المركزية',
      department: 'قيادة الأسطول والعمليات',
      clearanceLevel: roleMeta.clearance,
      securityClearance: roleMeta.clearance,
      phone: `+213 ${cleanPhoneDigits}`,
      avatar: createInitialsAvatar(`${cleanFirst} ${cleanLast}`),
      assignedVehiclesCount: 0,
      status: 'active',
      passwordHash: hashPassword(rawPassword),
    };

    users.push(newUser);
    saveUsersStore(users);

    const token = signSessionToken(newUser.id, newUser.role);
    res.status(201).json({
      success: true,
      token,
      user: sanitizeUser(newUser),
    });
  });

  // Login with email or military ID + password
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { identifier, password } = req.body || {};
    const normalizedIdentifier = typeof identifier === 'string' ? identifier.trim().toLowerCase() : '';
    const rawPassword = typeof password === 'string' ? password : '';

    if (!normalizedIdentifier || !rawPassword) {
      res.status(400).json({
        success: false,
        error: 'يرجى إدخال البريد الإلكتروني أو الرقم العسكري وكلمة المرور',
      });
      return;
    }

    const users = ensureStoreExists();
    const matchedUser = users.find(
      (u) =>
        u.email.toLowerCase() === normalizedIdentifier ||
        (u.militaryId && u.militaryId.toLowerCase() === normalizedIdentifier)
    );

    if (!matchedUser || !verifyPassword(rawPassword, matchedUser.passwordHash)) {
      res.status(401).json({
        success: false,
        error: 'البريد الإلكتروني / الرقم العسكري أو كلمة المرور غير صحيحة',
      });
      return;
    }

    const token = signSessionToken(matchedUser.id, matchedUser.role);
    res.json({
      success: true,
      token,
      user: sanitizeUser(matchedUser),
    });
  });

  // Current authenticated profile
  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const users = ensureStoreExists();
    const user = users.find((u) => u.id === req.authUser?.sub);
    if (!user) {
      res.status(404).json({ success: false, error: 'المستخدم غير موجود' });
      return;
    }
    res.json({ success: true, user: sanitizeUser(user) });
  });

  // Admin creates officer in directory (RBAC protected)
  app.post('/api/auth/users', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    if (
      req.authUser?.role !== 'fleet_commander' &&
      req.authUser?.role !== 'system_admin'
    ) {
      res.status(403).json({
        success: false,
        error: 'غير مصرح لك بإضافة مستخدمين في النظام',
      });
      return;
    }

    const {
      name,
      email,
      role,
      roleTitleArabic,
      militaryRank,
      militaryId,
      securityClearance,
      unit,
      phone,
      password,
    } = req.body || {};

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!cleanName || !cleanEmail) {
      res.status(400).json({ success: false, error: 'الاسم والبريد الإلكتروني مطلوبان' });
      return;
    }

    const users = ensureStoreExists();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      res.status(409).json({ success: false, error: 'البريد الإلكتروني مستخدم مسبقاً' });
      return;
    }

    const newUser: ServerUserRecord = {
      id: `u-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      role: typeof role === 'string' ? role : 'military_driver',
      roleTitleArabic: typeof roleTitleArabic === 'string' ? roleTitleArabic : 'مستخدم',
      militaryRank: typeof militaryRank === 'string' ? militaryRank : undefined,
      militaryId: typeof militaryId === 'string' ? militaryId : `DZ-${crypto.randomInt(100000, 1000000)}`,
      unit: typeof unit === 'string' ? unit : 'القيادة العامة',
      department: typeof unit === 'string' ? unit : 'القيادة العامة',
      clearanceLevel: typeof securityClearance === 'string' ? securityClearance : 'RESTRICTED',
      securityClearance: typeof securityClearance === 'string' ? securityClearance : 'RESTRICTED',
      phone: typeof phone === 'string' ? phone : '+213',
      avatar: createInitialsAvatar(cleanName),
      status: 'active',
      passwordHash: typeof password === 'string' && password.length >= 6 ? hashPassword(password) : null,
    };

    users.push(newUser);
    saveUsersStore(users);
    res.status(201).json({ success: true, user: sanitizeUser(newUser) });
  });

  // Step 1: Request 6-digit Email OTP for Password Reset via Resend (or configured SMTP)
  const handleSendResetCode = async (req: Request, res: Response) => {
    const { identifier, fallbackEmail, fallbackName, fallbackMilitaryId } = req.body || {};
    const normalizedIdentifier = typeof identifier === 'string' ? identifier.trim().toLowerCase() : '';

    if (!normalizedIdentifier) {
      res.status(400).json({
        success: false,
        error: 'يرجى إدخال البريد الإلكتروني أو الرقم العسكري المسجل',
      });
      return;
    }

    const users = ensureStoreExists();
    const matchedUser = users.find(
      (u) =>
        u.email.toLowerCase() === normalizedIdentifier ||
        (u.militaryId && u.militaryId.toLowerCase() === normalizedIdentifier)
    );

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const cleanFallbackEmail =
      typeof fallbackEmail === 'string' ? fallbackEmail.trim().toLowerCase() : '';

    if (!matchedUser && !emailRegex.test(cleanFallbackEmail)) {
      res.status(404).json({
        success: false,
        error: 'لم يتم العثور على حساب مسجل بهذا البريد الإلكتروني أو الرقم العسكري',
      });
      return;
    }

    const targetEmail = matchedUser ? matchedUser.email.trim().toLowerCase() : cleanFallbackEmail;
    const targetName = matchedUser
      ? matchedUser.name
      : typeof fallbackName === 'string' && fallbackName.trim()
      ? fallbackName.trim()
      : targetEmail;
    const targetUserId = matchedUser ? matchedUser.id : `local:${targetEmail}`;
    const targetMilitaryId = matchedUser
      ? matchedUser.militaryId
      : typeof fallbackMilitaryId === 'string' && fallbackMilitaryId.trim()
      ? fallbackMilitaryId.trim().toUpperCase()
      : undefined;
    const otpKey = matchedUser ? matchedUser.id : `local:${targetEmail}`;

    const existingOtp = pendingOtps.get(otpKey);
    if (existingOtp && Date.now() - existingOtp.lastSentAt < RESEND_COOLDOWN_MS) {
      const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - (Date.now() - existingOtp.lastSentAt)) / 1000);
      res.status(429).json({
        success: false,
        error: `يرجى الانتظار ${waitSeconds} ثانية قبل طلب إعادة إرسال الرمز`,
        retryAfterSeconds: waitSeconds,
      });
      return;
    }

    if (!getEmailProvider()) {
      res.status(503).json({
        success: false,
        code: 'EMAIL_NOT_CONFIGURED',
        error:
          'خدمة إرسال البريد الإلكتروني غير مهيأة على الخادم. يرجى ضبط متغير RESEND_API_KEY في إعدادات الأسرار (Secrets) ثم إعادة المحاولة.',
      });
      return;
    }

    const otpCode = crypto.randomInt(100000, 1000000).toString();
    const record: OtpRecord = {
      key: otpKey,
      userId: targetUserId,
      email: targetEmail,
      militaryId: targetMilitaryId,
      otpHash: hashOtp(targetUserId, otpCode),
      expiresAt: Date.now() + OTP_TTL_MS,
      attempts: 0,
      lastSentAt: Date.now(),
    };

    pendingOtps.set(otpKey, record);

    try {
      await sendOtpEmail(targetEmail, targetName, otpCode);
    } catch (err) {
      pendingOtps.delete(otpKey);
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error('Failed to dispatch password reset OTP email:', errMsg);

      if (err instanceof ResendDeliveryError) {
        const detail =
          err.statusCode === 401 || err.statusCode === 403
            ? 'تحقق من صحة مفتاح RESEND_API_KEY ومن تفعيل النطاق أو استخدام البريد المسجل في Resend.'
            : `سبب الرفض من مزود البريد: ${err.message}`;
        res.status(502).json({
          success: false,
          code: 'RESEND_REJECTED',
          error: `رفضت خدمة Resend إرسال رمز التحقق (${detail})`,
        });
        return;
      }

      res.status(502).json({
        success: false,
        error: 'تعذر إرسال رمز التحقق إلى البريد الإلكتروني، يرجى التحقق من إعدادات مزود البريد والمحاولة مجدداً',
      });
      return;
    }

    res.json({
      success: true,
      maskedEmail: maskEmail(targetEmail),
      expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
      resendCooldownSeconds: Math.floor(RESEND_COOLDOWN_MS / 1000),
    });
  };

  // Step 2: Verify 6-digit OTP and Update Password
  const handleVerifyResetCode = (req: Request, res: Response) => {
    const { identifier, otp, newPassword } = req.body || {};
    const normalizedIdentifier = typeof identifier === 'string' ? identifier.trim().toLowerCase() : '';
    const cleanOtp = typeof otp === 'string' ? otp.trim() : '';
    const rawPassword = typeof newPassword === 'string' ? newPassword : '';

    if (!normalizedIdentifier) {
      res.status(400).json({ success: false, error: 'يرجى تحديد البريد الإلكتروني أو الرقم العسكري' });
      return;
    }
    if (!/^\d{6}$/.test(cleanOtp)) {
      res.status(400).json({ success: false, error: 'يجب إدخال رمز تحقق مكون من 6 أرقام' });
      return;
    }
    if (rawPassword.length < 6 || rawPassword.length > 128) {
      res.status(400).json({ success: false, error: 'يجب أن تتكون كلمة المرور الجديدة من 6 أحرف على الأقل' });
      return;
    }

    const users = ensureStoreExists();
    const matchedUserIndex = users.findIndex(
      (u) =>
        u.email.toLowerCase() === normalizedIdentifier ||
        (u.militaryId && u.militaryId.toLowerCase() === normalizedIdentifier)
    );

    const matchedUser = matchedUserIndex !== -1 ? users[matchedUserIndex] : null;
    let record: OtpRecord | undefined = matchedUser
      ? pendingOtps.get(matchedUser.id)
      : pendingOtps.get(`local:${normalizedIdentifier}`);

    if (!record) {
      for (const candidate of pendingOtps.values()) {
        if (
          candidate.email.toLowerCase() === normalizedIdentifier ||
          (candidate.militaryId && candidate.militaryId.toLowerCase() === normalizedIdentifier)
        ) {
          record = candidate;
          break;
        }
      }
    }

    if (!record) {
      res.status(400).json({
        success: false,
        error: 'لا يوجد رمز تحقق نشط لهذا الحساب، يرجى طلب رمز تحقق جديد',
      });
      return;
    }

    if (Date.now() > record.expiresAt) {
      pendingOtps.delete(record.key);
      res.status(400).json({
        success: false,
        error: 'انتهت صلاحية رمز التحقق (10 دقائق)، يرجى طلب رمز جديد',
      });
      return;
    }

    record.attempts += 1;
    if (record.attempts > MAX_OTP_ATTEMPTS) {
      pendingOtps.delete(record.key);
      res.status(429).json({
        success: false,
        error: 'تم تجاوز الحد الأقصى لمحاولات إدخال الرمز، يرجى طلب رمز تحقق جديد',
      });
      return;
    }

    const candidateHash = hashOtp(record.userId, cleanOtp);
    const candidateBuf = Buffer.from(candidateHash, 'hex');
    const expectedBuf = Buffer.from(record.otpHash, 'hex');

    if (candidateBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(candidateBuf, expectedBuf)) {
      if (record.attempts >= MAX_OTP_ATTEMPTS) {
        pendingOtps.delete(record.key);
      }
      res.status(400).json({
        success: false,
        error: 'رمز التحقق غير صحيح، يرجى التأكد من الرمز المرسل إلى بريدك الإلكتروني',
      });
      return;
    }

    // Consume OTP immediately (single-use)
    pendingOtps.delete(record.key);

    // Update password hash securely if user exists in server store
    if (matchedUser && matchedUserIndex !== -1) {
      users[matchedUserIndex] = {
        ...matchedUser,
        passwordHash: hashPassword(rawPassword),
      };
      saveUsersStore(users);
    }

    res.json({
      success: true,
      email: record.email,
      message: 'تم التحقق من الرمز وتحديث كلمة المرور بنجاح',
    });
  };

  app.post('/api/auth/send-reset-code', handleSendResetCode);
  app.post('/api/auth/forgot-password/request', handleSendResetCode);
  app.post('/api/auth/verify-reset-code', handleVerifyResetCode);
  app.post('/api/auth/forgot-password/verify-reset', handleVerifyResetCode);

  // Structured JSON error handler for /api/* routes
  app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled API error:', err);
    res.status(500).json({
      success: false,
      error: 'حدث خطأ داخلي في الخادم أثناء معالجة الطلب',
    });
  });

  if (!IS_PRODUCTION) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fleet server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
