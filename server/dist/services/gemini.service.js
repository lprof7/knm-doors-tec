"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.composeDoorIntoRoom = composeDoorIntoRoom;
const generative_ai_1 = require("@google/generative-ai");
const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new generative_ai_1.GoogleGenerativeAI(apiKey) : null;
async function composeDoorIntoRoom(doorImageBase64, // PNG of the door, on transparent background
roomImageBase64, // The user's room photo
doorName) {
    if (!genAI) {
        console.warn('GEMINI_API_KEY is not configured. Returning mock composited image.');
        // Return the room image as is or a dummy base64 to prevent failing
        return roomImageBase64;
    }
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
        const prompt = `
      You are a professional interior design rendering assistant.
      I am providing you with two images:
      1. A room photo showing a doorway or wall where a door will be installed
      2. A product photo of a door named "${doorName}"

      Your task:
      - Composite the door from image 2 into the doorway or opening visible in image 1
      - Match the perspective, scale, and angle of the existing doorway precisely
      - Match the lighting and shadows to the ambient light in the room photo
      - Make the result look like a professional architectural visualization
      - Do not alter anything else in the room photo
      - Output only the composited image with no text, borders, or annotations

      Produce a photorealistic result that would help a customer visualize the final installation.
    `;
        const result = await model.generateContent([
            prompt,
            {
                inlineData: {
                    mimeType: 'image/jpeg',
                    data: roomImageBase64
                }
            },
            {
                inlineData: {
                    mimeType: 'image/png',
                    data: doorImageBase64
                }
            }
        ]);
        const response = result.response;
        const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData?.mimeType?.startsWith('image/'));
        if (!imagePart?.inlineData?.data) {
            throw new Error('Gemini did not return an image. Please try again with a clearer photo of the doorway.');
        }
        return imagePart.inlineData.data; // base64 string
    }
    catch (error) {
        console.error('Gemini composition failed:', error.message);
        throw error;
    }
}
