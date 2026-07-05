import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { db } from '../services/firebase.service';
import { composeDoorIntoRoom } from '../services/gemini.service';
import { composeDoorIntoRoomWithReplicate } from '../services/replicate.service';

function extractBase64FromDataUrl(dataUrl: string): string {
  const commaIndex = dataUrl.indexOf(',');
  if (commaIndex === -1) throw new Error('Invalid data URL format');
  return dataUrl.substring(commaIndex + 1);
}

function readImageFileAsBase64(filePath: string): string {
  const fullPath = path.join(__dirname, '../../data/images', path.basename(filePath));
  console.log('[VisualizerController] Reading image file:', fullPath);
  const buffer = fs.readFileSync(fullPath);
  console.log('[VisualizerController] File read, size:', buffer.length, 'bytes');
  return buffer.toString('base64');
}

export async function compose(req: Request, res: Response, next: NextFunction) {
  console.log('\n[VisualizerController] ===== COMPOSE REQUEST RECEIVED =====');
  console.log('[VisualizerController] Request body keys:', Object.keys(req.body));
  console.log('[VisualizerController] doorId:', req.body.doorId);
  console.log('[VisualizerController] roomImageBase64 length:', req.body.roomImageBase64?.length || 0);

  try {
    const { doorId, roomImageBase64 } = req.body;

    if (!doorId || !roomImageBase64) {
      console.error('[VisualizerController] Missing required fields');
      return res.status(400).json({
        success: false,
        error: 'doorId and roomImageBase64 are required',
      });
    }

    // Validate room image size
    if (roomImageBase64.length > 25 * 1024 * 1024) {
      console.error('[VisualizerController] Room image too large:', roomImageBase64.length);
      return res.status(400).json({
        success: false,
        error: 'Room image is too large. Please upload a smaller image (max 20MB).',
      });
    }

    // 1. Fetch door from database
    console.log('[VisualizerController] Fetching door:', doorId);
    const door = await db.getDoc('doors', doorId);
    if (!door) {
      console.error('[VisualizerController] Door not found:', doorId);
      return res.status(404).json({ success: false, error: 'Door not found' });
    }
    console.log('[VisualizerController] Door found:', door.name);
    console.log('[VisualizerController] Door imageUrl:', door.imageUrl?.substring(0, 80) + '...');

    // 2. Extract door image (data URL or local file)
    let doorBase64: string;
    if (door.imageUrl?.startsWith('data:')) {
      console.log('[VisualizerController] Extracting door image from inline data URL...');
      doorBase64 = extractBase64FromDataUrl(door.imageUrl);
    } else if (door.imageUrl?.startsWith('/images/')) {
      console.log('[VisualizerController] Reading door image from local file:', door.imageUrl);
      doorBase64 = readImageFileAsBase64(door.imageUrl);
    } else {
      console.error('[VisualizerController] Unknown door image URL type:', door.imageUrl?.substring(0, 50));
      throw new Error('Door image is not available. Please check the door configuration.');
    }
    console.log('[VisualizerController] Door image base64 length:', doorBase64.length);

    // 3. Clean up user base64 if it has data URL scheme
    let cleanRoomBase64 = roomImageBase64;
    if (roomImageBase64.startsWith('data:')) {
      const commaIndex = roomImageBase64.indexOf(',');
      if (commaIndex !== -1) {
        cleanRoomBase64 = roomImageBase64.substring(commaIndex + 1);
        console.log('[VisualizerController] Stripped data URL prefix. Clean length:', cleanRoomBase64.length);
      }
    }

    // 4. Call Gemini
    console.log('[VisualizerController] Calling Gemini composeDoorIntoRoom...');
    const startTime = Date.now();
    const resultBase64 = await composeDoorIntoRoom(doorBase64, cleanRoomBase64, door.name);
    const elapsed = Date.now() - startTime;
    console.log('[VisualizerController] Gemini returned result in', elapsed, 'ms');
    console.log('[VisualizerController] Result base64 length:', resultBase64?.length || 0);

    if (!resultBase64 || resultBase64.length < 100) {
      console.error('[VisualizerController] Gemini returned empty or invalid image data');
      throw new Error('Gemini returned an empty result. Please try again.');
    }

    // resultBase64 may already include a mime prefix or be raw base64
    const resultImage = resultBase64.startsWith('data:') ? resultBase64 : `data:image/jpeg;base64,${resultBase64}`;

    const isMock = typeof resultBase64 === 'string' && resultBase64.startsWith('data:image/svg+xml');
    console.log('[VisualizerController] ===== COMPOSE SUCCESS =====');
    console.log('[VisualizerController] Result type:', isMock ? 'MOCK (rate limited)' : 'REAL Gemini');
    res.json({
      success: true,
      resultImage,
      doorName: door.name,
      _mock: isMock,
    });

  } catch (error: any) {
    console.error('[VisualizerController] ===== COMPOSE ERROR =====');
    console.error('[VisualizerController] Error:', error.message);
    console.error('[VisualizerController] Stack:', error.stack);
    next(error);
  }
}

export async function replicateCompose(req: Request, res: Response, next: NextFunction) {
  console.log('\n[VisualizerController] ===== REPLICATE COMPOSE REQUEST RECEIVED =====');

  try {
    const { doorId, roomImageBase64 } = req.body;

    if (!doorId || !roomImageBase64) {
      return res.status(400).json({
        success: false,
        error: 'doorId and roomImageBase64 are required',
      });
    }

    if (roomImageBase64.length > 25 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        error: 'Room image is too large. Please upload a smaller image (max 20MB).',
      });
    }

    const door = await db.getDoc('doors', doorId);
    if (!door) {
      return res.status(404).json({ success: false, error: 'Door not found' });
    }

    let doorBase64: string;
    if (door.imageUrl?.startsWith('data:')) {
      doorBase64 = extractBase64FromDataUrl(door.imageUrl);
    } else if (door.imageUrl?.startsWith('/images/')) {
      doorBase64 = readImageFileAsBase64(door.imageUrl);
    } else {
      throw new Error('Door image is not available. Please check the door configuration.');
    }

    let cleanRoomBase64 = roomImageBase64;
    if (roomImageBase64.startsWith('data:')) {
      const commaIndex = roomImageBase64.indexOf(',');
      if (commaIndex !== -1) cleanRoomBase64 = roomImageBase64.substring(commaIndex + 1);
    }

    console.log('[VisualizerController] Calling Replicate composeDoorIntoRoomWithReplicate...');
    const startTime = Date.now();
    const resultImage = await composeDoorIntoRoomWithReplicate(doorBase64, cleanRoomBase64, door.name);
    const elapsed = Date.now() - startTime;
    console.log('[VisualizerController] Replicate returned result in', elapsed, 'ms');

    res.json({
      success: true,
      resultImage,
      doorName: door.name,
    });

  } catch (error: any) {
    console.error('[VisualizerController] ===== REPLICATE COMPOSE ERROR =====');
    console.error('[VisualizerController] Error:', error.message);
    next(error);
  }
}
