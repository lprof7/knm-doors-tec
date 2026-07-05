import { Request, Response, NextFunction } from 'express';
import { db, uploadImage } from '../services/firebase.service';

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
