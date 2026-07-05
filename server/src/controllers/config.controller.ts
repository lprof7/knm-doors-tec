import { Request, Response, NextFunction } from 'express';
import { db, uploadImage } from '../services/firebase.service';

export async function debug(req: Request, res: Response) {
  const key = (process.env.REPLICATE_API_KEY || process.env.REPLICATE_API_TOKEN || '').trim();
  let testResult: any = { notTested: true };
  if (key) {
    try {
      const r = await fetch('https://api.replicate.com/v1/models', {
        headers: { Authorization: `Bearer ${key}` },
      });
      testResult = { status: r.status, ok: r.ok };
      if (!r.ok) {
        const text = await r.text();
        testResult.body = text.substring(0, 200);
      }
    } catch (e: any) {
      testResult = { error: e.message };
    }
  }
  res.json({
    replicateKeySet: !!key,
    keyLength: key.length,
    keyPrefix: key ? key.substring(0, 5) + '...' : 'N/A',
    testResult,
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
