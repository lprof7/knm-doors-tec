import { Request, Response, NextFunction } from 'express';
import { db, uploadImage } from '../services/firebase.service';

export function debug(req: Request, res: Response) {
  const key = process.env.REPLICATE_API_KEY || process.env.REPLICATE_API_TOKEN || '';
  res.json({
    replicateKeySet: !!key.trim(),
    keyLength: key.trim().length,
    keyPrefix: key.trim() ? key.trim().substring(0, 5) + '...' : 'N/A',
    envKeys: Object.keys(process.env).filter(k => k.includes('REPLICATE') || k.includes('API')),
  });
}

export async function get(req: Request, res: Response, next: NextFunction) {
  try {
    const config = await db.getDoc('brand', 'brand');
    res.json(config);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const { companyName, primaryColor, accentColor, surfaceColor, contactPhone, contactEmail, contactAddress } = req.body;
    const updates: any = {
      companyName,
      primaryColor,
      accentColor,
      surfaceColor,
      contactPhone,
      contactEmail,
      contactAddress,
    };

    if (req.file) {
      updates.logoUrl = await uploadImage(req.file, 'brand');
    }

    await db.updateDoc('brand', 'brand', updates);
    res.json({ success: true, ...updates });
  } catch (error) {
    next(error);
  }
}
