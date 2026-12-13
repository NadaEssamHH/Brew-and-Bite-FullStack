import { Request, Response, NextFunction } from 'express';
import { supabaseAdmin, isSupabaseConfigured } from '../db/supabase';

export interface AuthenticatedRequest extends Request {
  ownerEmail?: string;
}

/** Verifies a Supabase Auth access token and allows only the configured owner email. */
export const adminAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();

  if (!isSupabaseConfigured || !supabaseAdmin || !ownerEmail) {
    res.status(503).json({ success: false, error: 'Owner authentication is not configured.' });
    return;
  }

  const authorization = req.headers.authorization;
  const token = authorization?.startsWith('Bearer ') ? authorization.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({ success: false, error: 'Sign in with the owner account to continue.' });
    return;
  }

  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data.user) {
      res.status(401).json({ success: false, error: 'Your session is invalid or expired. Please sign in again.' });
      return;
    }

    if (data.user.email?.trim().toLowerCase() !== ownerEmail || !data.user.email_confirmed_at) {
      res.status(403).json({ success: false, error: 'This account is not authorized to access the owner dashboard.' });
      return;
    }

    req.ownerEmail = ownerEmail;
    next();
  } catch {
    res.status(503).json({ success: false, error: 'Owner authentication could not be verified.' });
  }
};

