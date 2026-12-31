import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { adminAuth } from '../lib/firebase-admin.ts';

const INITIAL_ADMIN_EMAIL = 'saimkhancotact@gmail.com';

export function getAllowedAdminEmails(): Set<string> {
  const configured = (process.env['ADMIN_ALLOWED_EMAILS'] ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return new Set([INITIAL_ADMIN_EMAIL.toLowerCase(), ...configured]);
}

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return getAllowedAdminEmails().has(email.trim().toLowerCase());
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty token' });
    return;
  }

  try {
    req.user = await adminAuth.verifyIdToken(token);
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  await requireAuth(req, res, () => {
    const email = req.user?.email ?? '';
    const emailVerified = Boolean(req.user?.email_verified);
    if (!emailVerified || !isAuthorizedAdminEmail(email)) {
      res.status(403).json({
        error: 'Forbidden: This account does not have FFCI admin access.',
      });
      return;
    }
    next();
  });
};
