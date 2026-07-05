import Replicate from 'replicate';
import sharp from 'sharp';

let _replicate: Replicate | null = null;

function getReplicate(): Replicate {
  if (_replicate) return _replicate;
  const key = (process.env.REPLICATE_API_KEY || process.env.REPLICATE_API_TOKEN || '').trim();
  console.log('[ReplicateService] API key present:', !!key, 'length:', key.length);
  if (!key) throw new Error('REPLICATE_API_KEY is not configured on the server. Please check your .env file.');
  _replicate = new Replicate({ auth: key });
  return _replicate;
}

const COMPOSE_PROMPT = (doorName: string) =>
  `Precisely composite the door from the top-right corner into the doorway opening in the main room photo.

## CRITICAL — YOU MUST ANALYZE AND PRESERVE THE DOOR IN EXACT DETAIL:

1. **DEEP DOOR ANALYSIS — DO NOT SKIP**: Before compositing, carefully analyze every pixel of the door in the top-right corner. You must extract and preserve ALL of the following exactly:
   - Exact shape and proportions of the door panels
   - Exact wood grain pattern, direction, and color
   - Exact finish — gloss level, texture (matte, satin, glossy)
   - Exact hardware — handle design, finish, position, size
   - Exact hinges, keyhole, or any metal accents — shape and color
   - Exact paneling — number of panels, their shapes, depths, and borders
   - Exact carvings, moldings, or decorative elements
   - Exact color — every shade, tone, highlight, and shadow on the door
   - Exact edges — beveled, straight, rounded
   - The door must look like a PHOTO of the same door cut and placed into the room, NOT a reinterpretation or redesign.

2. **DOOR PLACEMENT**: Place the EXACT door (with ALL its original details intact) into the doorway. Match the perspective, scale, and angle. The door must look physically installed — same material, same design, same hardware, same everything.

3. **ROOM / WALL — DO NOT TOUCH**: Keep the room and wall EXACTLY as they are. Do NOT change wall color, texture, flooring, furniture, lighting fixtures, decorations, ceiling, or any existing element. Only the doorway area should change (to show the new door).

4. **LIGHTING**: Only add realistic cast shadows where the door meets the frame and floor. Do NOT change the door's original colors, brightness, or contrast to match the room — only add shadows around its edges for realism.

5. **NO CREATIVE CHANGES**: Zero modifications. No redesign. No reinterpretation. No new elements. No removed elements. No text. No watermarks. No borders. No annotations. No artistic license.

6. **OUTPUT**: The result must look identical to the original room photo EXCEPT that the doorway now contains the exact door from the reference image, with all its original details perfectly preserved.`;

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

  const rep = getReplicate();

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

  const output = await rep.run(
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
