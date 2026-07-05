import { Request, Response, NextFunction } from 'express';

export interface AuthRequest extends Request {
  user?: any;
}

export async function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split('Bearer ')[1];

  if (token === 'mock-admin-token') {
    req.user = { uid: 'mock-admin', email: 'admin@maisonelite.com' };
    return next();
  }

  return res.status(401).json({ error: 'Unauthorized: Invalid token' });
}
