"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
exports.uploadImage = uploadImage;
const admin = __importStar(require("firebase-admin"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const useLocalMock = !process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_PRIVATE_KEY;
if (!useLocalMock && !admin.apps.length) {
    try {
        admin.initializeApp({
            credential: admin.credential.cert({
                projectId: process.env.FIREBASE_PROJECT_ID,
                clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
            }),
            storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
        });
        console.log('Firebase Admin SDK initialized successfully.');
    }
    catch (err) {
        console.error('Firebase initialization failed. Falling back to local mock database.', err.message);
    }
}
else {
    console.log('Using local JSON mock database (FIREBASE_PROJECT_ID/FIREBASE_PRIVATE_KEY not set).');
}
// Local mock JSON database setup
const MOCK_DB_DIR = path_1.default.join(__dirname, '../../data');
if (!fs_1.default.existsSync(MOCK_DB_DIR)) {
    fs_1.default.mkdirSync(MOCK_DB_DIR, { recursive: true });
}
function readLocalFile(filename, defaultVal = []) {
    const filePath = path_1.default.join(MOCK_DB_DIR, filename);
    if (!fs_1.default.existsSync(filePath)) {
        fs_1.default.writeFileSync(filePath, JSON.stringify(defaultVal, null, 2));
        return defaultVal;
    }
    return JSON.parse(fs_1.default.readFileSync(filePath, 'utf-8'));
}
function writeLocalFile(filename, data) {
    const filePath = path_1.default.join(MOCK_DB_DIR, filename);
    fs_1.default.writeFileSync(filePath, JSON.stringify(data, null, 2));
}
// In case Firebase is not connected, we seed mock data for showrooms, config, and doors.
const defaultBrand = {
    companyName: "Maison Élite",
    logoUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100'><text x='10' y='50' font-size='20'>ME</text></svg>",
    primaryColor: "#1A1208",
    accentColor: "#C49A3C",
    surfaceColor: "#F7F3EE",
    contactPhone: "+33 1 42 78 56 90",
    contactEmail: "contact@maisonelite.com",
    contactAddress: "12 Rue des Francs-Bourgeois, 75004 Paris, France",
    updatedAt: new Date().toISOString()
};
const defaultShowrooms = [
    {
        id: "london",
        name: "The London Gallery",
        region: "Mayfair, United Kingdom",
        address: "24 Bruton Place, Mayfair, London W1J 6NE",
        phone: "+44 20 7493 8888",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCYGteBndk1QDCrgjNPGSPGb9hftsbShGpKa_DlocSHFKeu6rZXkEGFCpWTBmvMhrdBZRTjuPkXhjCi28tTF-Bx8zEJcwAeeA7keQ55woY8RIdS2sD8AjjqHi_pvqlkenADGuT9vBkA2fM-OLLB-jPdv_XESWeZFNBVBZEeJqsAzQTIbD1T6D7f1sY0WEmMggWu0zdseHC2jWns_DshtY04gwmBnnUviVIXF4NfyGjpln50Vhamx9J5Jg",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        id: "paris",
        name: "L'Atelier Parisien",
        region: "Le Marais, France",
        address: "12 Rue des Francs-Bourgeois, 75004 Paris",
        phone: "+33 1 42 78 56 90",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBeGPV5WCtYVTSRB50lhhWgK4ThYlo5qihokxX6dWePDHTpPHome_IwJVmuzRfNRTeZMk47BGjHF5blOBrzngGU7ZYc2HjUQuSY9L0qtBg1qez1iGgjFyDNApAzO2FYL9PMnJrhyVwQl6T0wAesUnmauFrGGbUlut9aMC9U3vL298peCVBrrxCVJXL76oby7yvYghFeA6SmCaWtc9DxT82C83OUHhZayDazC5MRnjI_lXIGdpyS5lXBew",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    }
];
const defaultDoors = [
    {
        id: "door1",
        name: "Walnut Grandeur",
        description: "A meticulously crafted solid walnut wooden door with brass hardware, presented in a high-end architectural setting.",
        showroomId: "paris",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBAgx1WtEasXX6s4ySuKEITXcGCFr9XVMAPcUcaqhCWkAMKAJrYNd0On73SgpCf3dDfkfJYiXr4VCqMNe5mHfw3nC92su_GOPgBn4Q7lmcUa6FyZ3Q6rxB5qizL3pNXknag3odqPC56uirb-LRmpz-QS20vv6gHBtxPVuy9Hzz85vUHRF6ABXDMYusCv65tthDXpC6LExGtq9KOEliaXzylLbwfPqYXJCNjHP51Ngzh7Kq1lwjxam64ug",
        tags: ["walnut", "solid", "modern"],
        featured: true,
        material: "Solid Walnut",
        hardware: "Burnished Brass",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    }
];
// Initialize JSON files if needed
readLocalFile('brand.json', defaultBrand);
readLocalFile('showrooms.json', defaultShowrooms);
readLocalFile('doors.json', defaultDoors);
// EXPORTED SERVICES
exports.db = {
    getCollection: async (collectionName) => {
        if (!useLocalMock && admin.apps.length) {
            const snapshot = await admin.firestore().collection(collectionName).get();
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }
        return readLocalFile(`${collectionName}.json`);
    },
    getDoc: async (collectionName, id) => {
        if (!useLocalMock && admin.apps.length) {
            const doc = await admin.firestore().collection(collectionName).doc(id).get();
            return doc.exists ? { id: doc.id, ...doc.data() } : null;
        }
        const list = readLocalFile(`${collectionName}.json`);
        if (collectionName === 'brand')
            return list; // Single doc
        return list.find((item) => item.id === id) || null;
    },
    addDoc: async (collectionName, data) => {
        if (!useLocalMock && admin.apps.length) {
            const docRef = await admin.firestore().collection(collectionName).add({
                ...data,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            });
            return docRef.id;
        }
        const list = readLocalFile(`${collectionName}.json`);
        const newId = Math.random().toString(36).substring(2, 9);
        const newDoc = {
            id: newId,
            ...data,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        list.push(newDoc);
        writeLocalFile(`${collectionName}.json`, list);
        return newId;
    },
    updateDoc: async (collectionName, id, data) => {
        if (!useLocalMock && admin.apps.length) {
            await admin.firestore().collection(collectionName).doc(id).update({
                ...data,
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            });
            return;
        }
        const list = readLocalFile(`${collectionName}.json`);
        if (collectionName === 'brand') {
            const updated = { ...list, ...data, updatedAt: new Date().toISOString() };
            writeLocalFile('brand.json', updated);
            return;
        }
        const index = list.findIndex((item) => item.id === id);
        if (index !== -1) {
            list[index] = { ...list[index], ...data, updatedAt: new Date().toISOString() };
            writeLocalFile(`${collectionName}.json`, list);
        }
    },
    deleteDoc: async (collectionName, id) => {
        if (!useLocalMock && admin.apps.length) {
            await admin.firestore().collection(collectionName).doc(id).delete();
            return;
        }
        const list = readLocalFile(`${collectionName}.json`);
        const filtered = list.filter((item) => item.id !== id);
        writeLocalFile(`${collectionName}.json`, filtered);
    }
};
// STORAGE HELPERS
async function uploadImage(file, folder) {
    if (!useLocalMock && admin.apps.length) {
        const bucket = admin.storage().bucket();
        const fileName = `${folder}/${Date.now()}_${file.originalname}`;
        const fileUpload = bucket.file(fileName);
        await fileUpload.save(file.buffer, {
            metadata: {
                contentType: file.mimetype,
            },
        });
        // Make public and get URL
        await fileUpload.makePublic();
        return `https://storage.googleapis.com/${bucket.name}/${fileName}`;
    }
    // Local fallback: convert to base64 data url for easy local rendering
    const base64Image = file.buffer.toString('base64');
    return `data:${file.mimetype};base64,${base64Image}`;
}
