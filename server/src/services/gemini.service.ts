import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;
console.log('[GeminiService] Initializing with API key:', apiKey ? `${apiKey.substring(0, 8)}...` : 'NOT SET');
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// gemini-2.0-flash is the standard Gemini 2.0 model supporting multimodal live / output
const MODEL_NAME = 'gemini-2.0-flash';

const COMPOSE_PROMPT = (doorName: string) => `You are an expert architectural visualization AI. Your task is to perform a precise photorealistic compositing of a luxury door into a room photograph.

## INPUT
- **Image 1 (Room Photo)**: A photograph of a room that contains a doorway opening or an empty wall space where a new door should be installed.
- **Image 2 (Door Product)**: A product photograph of a luxury door named "${doorName}" — this image shows the door on a clean background (often white or transparent).

## YOUR TASK — DOOR COMPOSITING
1. **IDENTIFY THE TARGET LOCATION**: Analyze the room photo to find the doorway opening, door frame, or wall recess where a door should be placed. If there is an existing door, replace it with the new one. If there is an empty frame, insert the new door into it.

2. **PERSPECTIVE & SCALE MATCHING**:
   - Carefully match the perspective of the door to the target opening
   - Adjust the width and height proportions to fit the existing frame dimensions
   - Ensure the door's vertical lines are straight and aligned with the frame

3. **LIGHTING & SHADOW INTEGRATION**:
   - Analyze the light sources in the room photo (direction, intensity, color temperature)
   - Apply matching shadows where the door meets the frame
   - Add subtle ambient occlusion at the door-frame junction
   - Match the door's brightness and contrast to the room's lighting conditions
   - Add realistic cast shadows from the door into the room

4. **COLOR HARMONY**:
   - Adjust the door's colors slightly if needed to match the room's color palette
   - The door material should look natural within the room context
   - Preserve the door's original material appearance (wood grain, finish, hardware)

5. **REALISTIC DETAILS**:
   - Make the door look physically present — as if it was installed in that exact location
   - Add subtle reflections on the door's surface if the room has bright light sources
   - The door handle/hardware should appear at the correct height and position
   - The gap between door and frame should look realistic (a few millimeters)

6. **DO NOT ALTER**:
   - Do not change any other furniture, decorations, flooring, walls, or ceiling in the room
   - Do not add any text, watermarks, borders, or annotations
   - Do not change the room's wall colors, floor texture, or any existing architectural elements
   - Keep the original lighting and ambiance of the room intact

## OUTPUT REQUIREMENTS
- Output ONLY the final composited image file
- No text, no explanations, no annotations
- The result must look like a professional architectural photograph
- High resolution and photorealistic quality
- The output should help a customer visualize exactly how this "${doorName}" door would look in their space`;

/**
 * Calls the Gemini API with exponential backoff on rate limit (429) errors.
 * Free tier limits: 10 RPM, 500 RPD — hitting 429 means we need to wait before retrying.
 */
async function callWithRetry(
  model: ReturnType<GoogleGenerativeAI['getGenerativeModel']>,
  content: Parameters<typeof model.generateContent>[0],
  maxRetries = 1
) {
  let lastError: any;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`[GeminiService] Attempt ${attempt}/${maxRetries}...`);
      return await model.generateContent(content);
    } catch (err: any) {
      lastError = err;

      console.log('[GeminiService] === SDK ERROR DETAILS ===');
      console.log('[GeminiService]   name:', err.name);
      console.log('[GeminiService]   message:', err.message);
      console.log('[GeminiService]   status:', err.status);
      console.log('[GeminiService]   statusText:', err.statusText);
      console.log('[GeminiService]   errorDetails:', JSON.stringify(err.errorDetails));
      console.log('[GeminiService]   stack:', err.stack?.substring(0, 300));
      // Log all own properties
      const ownProps: string[] = [];
      for (const key of Object.getOwnPropertyNames(err)) {
        ownProps.push(`${key}=${typeof err[key] === 'string' ? err[key] : JSON.stringify(err[key])?.substring(0, 100)}`);
      }
      console.log('[GeminiService]   ownProperties:', ownProps.join(', '));

      const isRateLimit =
        err.message?.includes('429') ||
        err.message?.toLowerCase().includes('quota') ||
        err.message?.toLowerCase().includes('rate');

      if (isRateLimit && attempt < maxRetries) {
        const waitMs = attempt * 15_000;
        console.warn(`[GeminiService] Rate limited (attempt ${attempt}). Waiting ${waitMs / 1000}s then retry...`);
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }

      throw err;
    }
  }

  throw lastError;
}

/**
 * Generates a mock composited result when the Gemini API is rate-limited.
 * Creates an SVG that embeds the room photo and overlays demo text/frame
 * so the user can still see a visual result in the demo flow.
 */
function generateMockComposite(
  roomBase64: string,
  doorBase64: string,
  doorName: string
): string {
  const encodedRoom = roomBase64.length > 300000 ? roomBase64.substring(0, 300000) : roomBase64;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <rect x="0" y="0" width="800" height="600" fill="#1A1208"/>
  <!-- Room image in background -->
  <image href="data:image/jpeg;base64,${encodedRoom}" width="800" height="600" preserveAspectRatio="xMidYMid slice"/>
  <!-- Dark overlay -->
  <rect x="0" y="0" width="800" height="600" fill="rgba(0,0,0,0.35)"/>
  <!-- Door outline -->
  <rect x="280" y="50" width="240" height="500" rx="4" fill="none" stroke="#C49A3C" stroke-width="3" stroke-dasharray="8,5"/>
  <rect x="280" y="50" width="240" height="500" rx="4" fill="rgba(196,154,60,0.08)"/>
  <!-- Door visualization panel -->
  <rect x="310" y="160" width="180" height="260" rx="6" fill="rgba(196,154,60,0.15)" stroke="#C49A3C" stroke-width="1.5"/>
  <rect x="330" y="190" width="140" height="80" rx="4" fill="rgba(196,154,60,0.1)" stroke="#C49A3C" stroke-width="0.5"/>
  <rect x="330" y="290" width="140" height="110" rx="4" fill="rgba(196,154,60,0.1)" stroke="#C49A3C" stroke-width="0.5"/>
  <text x="400" y="460" text-anchor="middle" font-family="Georgia,serif" font-size="28" fill="#C49A3C" font-weight="bold">${doorName.replace(/"/g, "'")}</text>
  <!-- Top bar -->
  <rect x="0" y="0" width="800" height="48" fill="rgba(26,18,8,0.92)"/>
  <text x="400" y="30" text-anchor="middle" font-family="Georgia,serif" font-size="17" fill="#C49A3C" letter-spacing="4">MAISON ÉLITE — AI VISUALIZER</text>
  <!-- Badge DEMO -->
  <rect x="680" y="10" width="105" height="28" rx="14" fill="#C49A3C"/>
  <text x="732" y="29" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1A1208" font-weight="bold">DEMO PREVIEW</text>
  <!-- Bottom status -->
  <rect x="0" y="555" width="800" height="45" fill="rgba(26,18,8,0.92)"/>
  <text x="400" y="582" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#F7F3EE">Gemini AI compositing unavailable — API rate limit reached. Showing preview layout.</text>
</svg>`;

  return 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
}

export async function composeDoorIntoRoom(
  doorImageBase64: string,
  roomImageBase64: string,
  doorName: string
): Promise<string> {
  console.log('[GeminiService] ===== COMPOSE DOOR INTO ROOM START =====');
  console.log('[GeminiService] Door name:', doorName);
  console.log('[GeminiService] Door image base64 length:', doorImageBase64?.length ?? 0);
  console.log('[GeminiService] Room image base64 length:', roomImageBase64?.length ?? 0);

  // ── Guard: API key ──────────────────────────────────────────────────────────
  if (!genAI) {
    throw new Error('GEMINI_API_KEY is not configured on the server. Please check your .env file.');
  }

  // ── Guard: Input images ─────────────────────────────────────────────────────
  if (!doorImageBase64 || doorImageBase64.length < 100) {
    throw new Error('Door image data is invalid or empty.');
  }
  if (!roomImageBase64 || roomImageBase64.length < 100) {
    throw new Error('Room image data is invalid or empty.');
  }

  // ── Call Gemini ─────────────────────────────────────────────────────────────
  const startTime = Date.now();
  let result: any;

  try {
    const model = genAI.getGenerativeModel({
      model: MODEL_NAME,
      generationConfig: {
        responseModalities: ['IMAGE', 'TEXT'],
      } as any,
    });

    console.log('[GeminiService] Using model:', MODEL_NAME);

    // Dynamic mime type detection for the door image
    let doorMime = 'image/jpeg'; // Default to jpeg for door.jpg
    let cleanDoorBase64 = doorImageBase64;
    if (doorImageBase64.startsWith('data:')) {
      const commaIndex = doorImageBase64.indexOf(',');
      if (commaIndex !== -1) {
        cleanDoorBase64 = doorImageBase64.substring(commaIndex + 1);
        const match = doorImageBase64.substring(0, commaIndex).match(/data:(image\/[^;]+);base64/);
        if (match) {
          doorMime = match[1];
        }
      }
    }
    console.log('[GeminiService] Door image MIME type:', doorMime, 'Clean length:', cleanDoorBase64.length);

    result = await callWithRetry(model, [
      COMPOSE_PROMPT(doorName),
      {
        inlineData: {
          mimeType: 'image/jpeg',
          data: roomImageBase64,
        },
      },
      {
        inlineData: {
          mimeType: doorMime,
          data: cleanDoorBase64,
        },
      },
    ]);

    const elapsed = Date.now() - startTime;
    console.log('[GeminiService] Response received in', elapsed, 'ms');

    // ── Parse response ──────────────────────────────────────────────────────
    const response = result.response;
    const parts = response.candidates?.[0]?.content?.parts ?? [];

    console.log('[GeminiService] Response parts count:', parts.length);
    parts.forEach((part: any, i: number) => {
      if (part.text) {
        console.log(`[GeminiService] Part ${i}: text — "${part.text.substring(0, 80)}..."`);
      } else if (part.inlineData) {
        console.log(
          `[GeminiService] Part ${i}: image — mime=${part.inlineData.mimeType}, length=${part.inlineData.data?.length ?? 0}`
        );
      } else {
        console.log(`[GeminiService] Part ${i}: unknown type`);
      }
    });

    // Look for an image part in the response
    const imagePart = parts.find((p: any) => p.inlineData?.mimeType?.startsWith('image/'));

    if (imagePart?.inlineData?.data) {
      console.log('[GeminiService] Image extracted successfully. Base64 length:', imagePart.inlineData.data.length);
      console.log('[GeminiService] ===== COMPOSE DOOR INTO ROOM SUCCESS =====');
      return imagePart.inlineData.data;
    }

    // The model returned text instead of an image — log it and throw
    const textPart = parts.find((p: any) => p.text);
    if (textPart?.text) {
      console.warn('[GeminiService] Model returned text instead of image:', textPart.text.substring(0, 300));
    }

    throw new Error(
      'Gemini returned a text response instead of an image. ' +
      'Try uploading a clearer photo of the doorway with the full frame visible, ' +
      'taken straight-on with good lighting.'
    );

  } catch (error: any) {
    const elapsed = Date.now() - startTime;
    console.error('[GeminiService] ===== COMPOSE FAILED (after ' + elapsed + 'ms) =====');
    console.error('[GeminiService] Error name      :', error.name);
    console.error('[GeminiService] Error message   :', error.message);
    console.error('[GeminiService] Error status    :', error.status);
    console.error('[GeminiService] Error statusText:', error.statusText);
    console.error('[GeminiService] Error details   :', JSON.stringify(error.errorDetails));

    // Log the full stack
    if (error.stack) {
      console.error('[GeminiService] Error stack:', error.stack);
    }

    // Log the model, images info for debugging
    console.error('[GeminiService] Context: model=' + MODEL_NAME + ', door=' + doorName.substring(0, 30));

    // ── Map known Gemini errors to user-friendly messages ───────────────────
    if (error.message?.includes('API_KEY_INVALID')) {
      throw new Error('Invalid Gemini API key. Please check the GEMINI_API_KEY environment variable.');
    }

    if (error.message?.includes('SAFETY')) {
      throw new Error('The image content was blocked by safety filters. Please try with a different room photo.');
    }

    if (
      error.message?.includes('quota') ||
      error.message?.includes('429') ||
      error.message?.toLowerCase().includes('rate')
    ) {
      const retryAfter = error.errorDetails?.[0]?.retryDelay || 'unknown';
      console.error('[GeminiService] Rate limit details. retryDelay:', retryAfter);
      throw new Error(
        'Gemini API rate limit reached (free tier limit is 10 requests per minute). ' +
        'Please wait 1-2 minutes before trying again to let the quota reset.'
      );
    }

    if (error.message?.includes('PERMISSION_DENIED')) {
      throw new Error(
        'API permission denied. Image generation may not be enabled for your project. ' +
        'Go to aistudio.google.com, select your project, and generate one image manually to activate image output.'
      );
    }

    // Re-throw anything else as-is
    console.error('[GeminiService] Unhandled error type, re-throwing as-is.');
    throw error;
  }
}