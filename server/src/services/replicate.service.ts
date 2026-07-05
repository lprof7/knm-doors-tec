import Replicate from 'replicate';
import sharp from 'sharp';

const apiKey = process.env.REPLICATE_API_KEY;
console.log('[ReplicateService] Initializing with API key:', apiKey ? `${apiKey.substring(0, 8)}...` : 'NOT SET');

const replicate = apiKey ? new Replicate({ auth: apiKey }) : null;

const COMPOSE_PROMPT = (doorName: string) =>
  `Precisely composite the door from the top-right corner into the doorway opening in the main room photo.

## CRITICAL RULES — STRICTLY FOLLOW:

1. **DOOR**: Take the door from the top-right corner. Place it into the doorway. Preserve its exact appearance — same shape, material, wood grain, finish, hardware, handle, color, and all details. Do NOT modify, redesign, or reinterpret the door.

2. **ROOM / WALL**: Keep the room and wall EXACTLY as they are — same wall texture, color, flooring, furniture, lighting, decorations. Do NOT change, remove, or alter any existing element in the room.

3. **COMPOSITING ONLY**: Only place the door into the doorway opening. Match the perspective, scale, and angle of the frame. Do NOT blend, morph, or change the door's design.

4. **LIGHTING**: Match the door's lighting to the room — add realistic shadows where the door meets the frame, but do not change the door's original colors or materials.

5. **NO CREATIVE CHANGES**: Do not add anything new. Do not remove anything existing. Do not change wall colors, flooring, furniture, or decorations. Do not add text, watermarks, borders, or annotations.

6. **OUTPUT**: The final image must look like the original room photo with only the door composited in — nothing else changed.`;

async function combineImages(roomBase64: string, doorBase64: string): Promise<string> {
  const roomBuf = Buffer.from(roomBase64, 'base64');
  const doorBuf = Buffer.from(doorBase64, 'base64');

  const roomMeta = await sharp(roomBuf).metadata();
  const roomWidth = roomMeta.width || 1024;
  const doorResized = await sharp(doorBuf)
    .resize({ width: Math.round(roomWidth * 0.2) })
    .toBuffer();

  const margin = Math.round(roomWidth * 0.02);
  const doorWidth = Math.round(roomWidth * 0.2);

  const combined = await sharp(roomBuf)
    .composite([{
      input: doorResized,
      top: margin,
      left: roomWidth - doorWidth - margin,
    }])
    .jpeg({ quality: 92 })
    .toBuffer();

  return combined.toString('base64');
}

export async function composeDoorIntoRoomWithReplicate(
  doorImageBase64: string,
  roomImageBase64: string,
  doorName: string
): Promise<string> {
  console.log('[ReplicateService] ===== COMPOSE DOOR INTO ROOM (Replicate) START =====');
  console.log('[ReplicateService] Door name:', doorName);

  if (!replicate) {
    throw new Error('REPLICATE_API_KEY is not configured on the server. Please check your .env file.');
  }

  let cleanDoor = doorImageBase64;
  if (doorImageBase64.startsWith('data:')) {
    const comma = doorImageBase64.indexOf(',');
    if (comma !== -1) cleanDoor = doorImageBase64.substring(comma + 1);
  }

  let cleanRoom = roomImageBase64;
  if (roomImageBase64.startsWith('data:')) {
    const comma = roomImageBase64.indexOf(',');
    if (comma !== -1) cleanRoom = roomImageBase64.substring(comma + 1);
  }

  const combinedBase64 = await combineImages(cleanRoom, cleanDoor);
  const dataUri = `data:image/jpeg;base64,${combinedBase64}`;

  console.log('[ReplicateService] Calling Replicate flux-kontext-pro...');
  const startTime = Date.now();

  const output = await replicate.run(
    'black-forest-labs/flux-kontext-pro',
    {
      input: {
        prompt: COMPOSE_PROMPT(doorName),
        input_image: dataUri,
        safety_tolerance: 2,
        output_format: 'jpg',
      },
    }
  );

  const elapsed = Date.now() - startTime;
  console.log('[ReplicateService] Response received in', elapsed, 'ms');
  console.log('[ReplicateService] Output type:', typeof output);
  console.log('[ReplicateService] Output constructor:', (output as any)?.constructor?.name);
  console.log('[ReplicateService] Output keys:', Object.keys(output || {}));

  let resultUrl: string | null = null;

  if (typeof output === 'string') {
    resultUrl = output;
  } else if (typeof (output as any)?.url === 'function') {
    resultUrl = (output as any).url();
  } else if (Array.isArray(output)) {
    const first = output[0];
    if (typeof first === 'string') resultUrl = first;
    else if (typeof (first as any)?.url === 'function') resultUrl = (first as any).url();
    else resultUrl = String(first);
  } else if (output && typeof output === 'object') {
    const obj = output as Record<string, any>;
    if (typeof obj.url === 'function') resultUrl = obj.url();
    else if (typeof obj.url === 'string') resultUrl = obj.url;
    else {
      for (const key of Object.keys(obj)) {
        const val = obj[key];
        if (typeof val === 'string' && (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('data:'))) {
          resultUrl = val;
          break;
        }
      }
    }
  }

  if (!resultUrl) {
    if (output && typeof output === 'object') console.error('[ReplicateService] Full output:', JSON.stringify(output));
    throw new Error(`Could not extract result URL from Replicate output. Type: ${typeof output}, Constructor: ${(output as any)?.constructor?.name}`);
  }

  console.log('[ReplicateService] Result URL:', resultUrl);

  const imgResponse = await fetch(resultUrl);
  const buffer = Buffer.from(await imgResponse.arrayBuffer());
  const resultBase64 = buffer.toString('base64');

  console.log('[ReplicateService] ===== COMPOSE SUCCESS =====');
  return `data:image/jpeg;base64,${resultBase64}`;
}
