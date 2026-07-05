import fs from 'fs';
import path from 'path';

console.log('[DB] Using local JSON mock database (no Firebase).');

const MOCK_DB_DIR = path.join(__dirname, '../../data');
if (!fs.existsSync(MOCK_DB_DIR)) {
  fs.mkdirSync(MOCK_DB_DIR, { recursive: true });
}

function readLocalFile(filename: string, defaultVal: any = []) {
  const filePath = path.join(MOCK_DB_DIR, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultVal, null, 2));
    return defaultVal;
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function writeLocalFile(filename: string, data: any) {
  const filePath = path.join(MOCK_DB_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// Seed defaults if files don't exist yet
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
    imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='150'><rect width='200' height='150' fill='%23C49A3C'/><text x='20' y='80' font-size='16' fill='white' font-family='serif'>London Gallery</text></svg>",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "paris",
    name: "L'Atelier Parisien",
    region: "Le Marais, France",
    address: "12 Rue des Francs-Bourgeois, 75004 Paris",
    phone: "+33 1 42 78 56 90",
    imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='150'><rect width='200' height='150' fill='%235C3A21'/><text x='10' y='80' font-size='14' fill='white' font-family='serif'>Atelier Parisien</text></svg>",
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
    imageUrl: "/images/door.jpg",
    tags: ["walnut", "solid", "modern"],
    featured: true,
    material: "Solid Walnut",
    hardware: "Burnished Brass",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

readLocalFile('brand.json', defaultBrand);
readLocalFile('showrooms.json', defaultShowrooms);
readLocalFile('doors.json', defaultDoors);

export const db = {
  getCollection: async (collectionName: string) => {
    return readLocalFile(`${collectionName}.json`);
  },

  getDoc: async (collectionName: string, id: string) => {
    const list = readLocalFile(`${collectionName}.json`);
    if (collectionName === 'brand') return list;
    return list.find((item: any) => item.id === id) || null;
  },

  addDoc: async (collectionName: string, data: any) => {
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

  updateDoc: async (collectionName: string, id: string, data: any) => {
    const list = readLocalFile(`${collectionName}.json`);
    if (collectionName === 'brand') {
      const updated = { ...list, ...data, updatedAt: new Date().toISOString() };
      writeLocalFile('brand.json', updated);
      return;
    }
    const index = list.findIndex((item: any) => item.id === id);
    if (index !== -1) {
      list[index] = { ...list[index], ...data, updatedAt: new Date().toISOString() };
      writeLocalFile(`${collectionName}.json`, list);
    }
  },

  deleteDoc: async (collectionName: string, id: string) => {
    const list = readLocalFile(`${collectionName}.json`);
    const filtered = list.filter((item: any) => item.id !== id);
    writeLocalFile(`${collectionName}.json`, filtered);
  }
};

export async function uploadImage(file: Express.Multer.File, folder: string): Promise<string> {
  const base64Image = file.buffer.toString('base64');
  return `data:${file.mimetype};base64,${base64Image}`;
}
