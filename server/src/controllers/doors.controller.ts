import { Request, Response, NextFunction } from 'express';
import { db, uploadImage } from '../services/firebase.service';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const { showroomId, featured } = req.query;
    let doors = await db.getCollection('doors');

    if (showroomId) {
      doors = doors.filter((door: any) => door.showroomId === showroomId);
    }
    if (featured === 'true') {
      doors = doors.filter((door: any) => door.featured === true);
    }

    res.json(doors);
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const door = await db.getDoc('doors', id);
    if (!door) return res.status(404).json({ error: 'Door not found' });
    res.json(door);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, description, showroomId, tags, featured, material, hardware } = req.body;
    let imageUrl = '';

    if (req.file) {
      imageUrl = await uploadImage(req.file, 'doors');
    }

    const tagList = typeof tags === 'string' ? tags.split(',').map((t: string) => t.trim()) : tags;

    const id = await db.addDoc('doors', {
      name,
      description,
      showroomId,
      imageUrl,
      tags: tagList || [],
      featured: featured === 'true' || featured === true,
      material,
      hardware,
    });

    res.status(201).json({ id, name, description, showroomId, imageUrl, tags: tagList, featured, material, hardware });
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { name, description, showroomId, tags, featured, material, hardware } = req.body;
    const updates: any = { name, description, showroomId, material, hardware };

    if (tags) {
      updates.tags = typeof tags === 'string' ? tags.split(',').map((t: string) => t.trim()) : tags;
    }
    if (featured !== undefined) {
      updates.featured = featured === 'true' || featured === true;
    }
    if (req.file) {
      updates.imageUrl = await uploadImage(req.file, 'doors');
    }

    await db.updateDoc('doors', id, updates);
    res.json({ id, ...updates });
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    await db.deleteDoc('doors', id);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}
