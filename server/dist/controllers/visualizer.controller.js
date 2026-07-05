"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.compose = compose;
const axios_1 = __importDefault(require("axios"));
const firebase_service_1 = require("../services/firebase.service");
const gemini_service_1 = require("../services/gemini.service");
// Helper to fetch image from URL and convert to base64
async function fetchImageAsBase64(url) {
    // If it's already a base64 Data URL, extract the base64 part
    if (url.startsWith('data:')) {
        const commaIndex = url.indexOf(',');
        if (commaIndex !== -1) {
            return url.substring(commaIndex + 1);
        }
    }
    try {
        const response = await axios_1.default.get(url, { responseType: 'arraybuffer' });
        const buffer = Buffer.from(response.data, 'binary');
        return buffer.toString('base64');
    }
    catch (error) {
        console.error(`Failed to fetch image from URL ${url}:`, error.message);
        throw new Error('Failed to retrieve door image asset');
    }
}
async function compose(req, res, next) {
    try {
        const { doorId, roomImageBase64 } = req.body;
        if (!doorId || !roomImageBase64) {
            return res.status(400).json({ error: 'doorId and roomImageBase64 are required' });
        }
        // 1. Fetch door from Firestore
        const door = await firebase_service_1.db.getDoc('doors', doorId);
        if (!door)
            return res.status(404).json({ error: 'Door not found' });
        // 2. Fetch door image as base64
        const doorBase64 = await fetchImageAsBase64(door.imageUrl);
        // Clean up user base64 if it has data url scheme
        let cleanRoomBase64 = roomImageBase64;
        if (roomImageBase64.startsWith('data:')) {
            const commaIndex = roomImageBase64.indexOf(',');
            if (commaIndex !== -1) {
                cleanRoomBase64 = roomImageBase64.substring(commaIndex + 1);
            }
        }
        // 3. Call Gemini
        const resultBase64 = await (0, gemini_service_1.composeDoorIntoRoom)(doorBase64, cleanRoomBase64, door.name);
        res.json({
            success: true,
            resultImage: `data:image/jpeg;base64,${resultBase64}`,
            doorName: door.name,
        });
    }
    catch (error) {
        next(error);
    }
}
