import { Request, Response, NextFunction } from 'express';
import { db, uploadImage } from '../services/firebase.service';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const showrooms = await db.getCollection('showrooms');
    res.json(showrooms);
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const showroom = await db.getDoc('showrooms', id);
    if (!showroom) return res.status(404).json({ error: 'Showroom not found' });
    res.json(showroom);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, region, address, phone } = req.body;
    let imageUrl = '';

    if (req.file) {
      imageUrl = await uploadImage(req.file, 'showrooms');
    }

    const id = await db.addDoc('showrooms', {
      name,
      region,
      address,
      phone,
      imageUrl,
    });

    res.status(201).json({ id, name, region, address, phone, imageUrl });
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { name, region, address, phone } = req.body;
    const updates: any = { name, region, address, phone };

    if (req.file) {
      updates.imageUrl = await uploadImage(req.file, 'showrooms');
    }

    await db.updateDoc('showrooms', id, updates);
    res.json({ id, ...updates });
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    await db.deleteDoc('showrooms', id);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}
