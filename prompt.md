# AI Coding Agent Prompt — Luxury Doors & Furniture Website

## Project Identity

You are building a full-stack web application for a **luxury furniture and doors company** that operates multiple physical showrooms across the country. The website is visitor-facing (no user registration or accounts). A separate admin dashboard allows the company to manage showrooms, products, and branding settings. The signature feature is an **AI-powered Door Visualizer** that composites a selected door onto a user-uploaded room photo using the Gemini API.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS v3 + custom CSS variables for theming |
| Animations | Framer Motion |
| Routing | React Router v6 |
| Backend | Node.js + Express (TypeScript) |
| Database & Auth | Firebase Firestore + Firebase Storage + Firebase Auth (admin only) |
| AI Image Compositing | Google Gemini API (`gemini-2.0-flash-exp` or latest image editing model) |
| Image Hosting | Firebase Storage |
| State Management | Zustand |
| HTTP Client | Axios |
| Form Handling | React Hook Form |
| Config/Env | dotenv |

---

## Project Structure

```
project-root/
├── client/                          # React frontend
│   ├── src/
│   │   ├── assets/                  # Static assets (fonts, default logo)
│   │   ├── components/
│   │   │   ├── common/              # Button, Card, Modal, Loader, ImageUpload
│   │   │   ├── layout/              # Navbar, Footer, AdminSidebar
│   │   │   └── sections/            # HeroSection, ShowroomsStrip, FeaturedDoors, VisualizerTeaser
│   │   ├── pages/
│   │   │   ├── public/              # Home, Showrooms, ShowroomDetail, DoorDetail, Visualizer
│   │   │   └── admin/               # AdminLogin, AdminDashboard, ShowroomsManager, ProductsManager, Settings
│   │   ├── hooks/                   # useShowrooms, useDoors, useVisualizer, useBrandConfig
│   │   ├── store/                   # Zustand stores: brandStore, visualizerStore
│   │   ├── services/                # api.ts (Axios instance), visualizer.service.ts
│   │   ├── theme/                   # theme.ts — all CSS variable tokens
│   │   ├── types/                   # Showroom, Door, BrandConfig TypeScript interfaces
│   │   └── App.tsx
│   ├── index.html
│   └── vite.config.ts
│
├── server/                          # Express backend
│   ├── src/
│   │   ├── routes/
│   │   │   ├── showrooms.routes.ts
│   │   │   ├── doors.routes.ts
│   │   │   ├── visualizer.routes.ts
│   │   │   └── config.routes.ts
│   │   ├── controllers/
│   │   │   ├── showrooms.controller.ts
│   │   │   ├── doors.controller.ts
│   │   │   ├── visualizer.controller.ts
│   │   │   └── config.controller.ts
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts    # Firebase token verification
│   │   │   ├── upload.middleware.ts  # Multer for image uploads
│   │   │   └── error.middleware.ts
│   │   ├── services/
│   │   │   ├── firebase.service.ts   # Firestore + Storage helpers
│   │   │   └── gemini.service.ts     # Gemini API image compositing
│   │   ├── types/                    # Shared TypeScript types
│   │   └── index.ts                  # Express app entry
│   └── tsconfig.json
│
├── shared/                           # Shared types between client and server
│   └── types.ts
│
├── .env.example
└── README.md
```

---

## Data Models (Firestore Collections)

### `showrooms` collection
```typescript
interface Showroom {
  id: string;
  name: string;               // Showroom display name
  region: string;             // City or region (e.g., "Algiers", "Oran")
  address: string;
  phone?: string;
  imageUrl: string;           // Firebase Storage URL
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### `doors` collection
```typescript
interface Door {
  id: string;
  name: string;
  description: string;
  showroomId: string;         // Reference to parent showroom
  imageUrl: string;           // Firebase Storage URL — high-res door image on white/transparent background
  tags: string[];             // e.g., ["oak", "double", "modern"]
  featured: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### `config` collection (single document: `brand`)
```typescript
interface BrandConfig {
  companyName: string;
  logoUrl: string;            // Firebase Storage URL
  primaryColor: string;       // Hex e.g. "#1A1208"
  accentColor: string;        // Hex e.g. "#C49A3C"
  surfaceColor: string;       // Hex e.g. "#F7F3EE"
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  updatedAt: Timestamp;
}
```

---

## Frontend — Detailed Implementation

### Theme System

Create `client/src/theme/theme.ts` that reads from the `BrandConfig` loaded at startup and injects CSS custom properties on `document.documentElement`:

```typescript
export function applyTheme(config: BrandConfig) {
  const root = document.documentElement;
  root.style.setProperty('--color-primary', config.primaryColor);
  root.style.setProperty('--color-accent', config.accentColor);
  root.style.setProperty('--color-surface', config.surfaceColor);
  root.style.setProperty('--company-name', `"${config.companyName}"`);
}
```

All Tailwind classes that need brand colors must use CSS variables via `tailwind.config.js`:
```js
extend: {
  colors: {
    primary: 'var(--color-primary)',
    accent: 'var(--color-accent)',
    surface: 'var(--color-surface)',
  }
}
```

### Fonts

Load from Google Fonts in `index.html`:
- `Playfair Display` — weights 400, 600, 700
- `Cormorant Garamond` — weights 300, 400, 500 italic
- `Inter` — weights 400, 500, 600

### Pages

#### `/` — Homepage
Sections in order:
1. `<HeroSection />` — full-viewport cinematic image, company name, subtitle, two CTA buttons (Explore Collection → `/showrooms`, Try Door Visualizer → `/visualizer`). Parallax on background image via Framer Motion `useScroll`.
2. `<ShowroomsStrip />` — horizontal scroll of showroom cards loaded from API.
3. `<FeaturedDoors />` — 3-column masonry grid of doors where `featured: true`.
4. `<VisualizerTeaser />` — split layout with before/after image comparison and CTA.
5. `<Footer />`

#### `/showrooms` — All Showrooms
- Fetch all showrooms from `GET /api/showrooms`
- Display in a 2-column responsive grid
- Each card: image, name, region, `View Products →` link

#### `/showrooms/:id` — Showroom Detail
- Fetch showroom by ID
- Fetch doors for this showroom: `GET /api/doors?showroomId=:id`
- Hero banner with showroom image and name
- 3-column door grid

#### `/doors/:id` — Door Detail
- Fetch door + its parent showroom
- 60/40 split: large image left, details right
- Name, description, tags as pills (gold bordered)
- CTA button: `Try This Door in Your Space` → navigate to `/visualizer?doorId=:id`

#### `/visualizer` — Door Visualizer (Main Feature)

**This page is the most important. Build it with care.**

Flow:
1. If `doorId` query param exists → auto-load that door into the panel. If not → show mini door catalog grid for selection.
2. Once door is selected → show upload zone (drag & drop + click to upload).
3. On image upload → show preview + `Generate Visualization` button.
4. On button click → POST to `/api/visualizer/compose` with:
   ```json
   {
     "doorId": "string",
     "roomImageBase64": "string"   // base64 encoded room photo
   }
   ```
5. Show animated loading state (gold circular spinner, "Compositing your door..." text).
6. On result → show full result image with before/after comparison toggle.
7. Offer `Download Result` button and `Try Another Door` button.

State machine for this page (use Zustand `visualizerStore`):
```typescript
type VisualizerState = 'idle' | 'door_selected' | 'image_uploaded' | 'processing' | 'result' | 'error';
```

File upload constraints: JPG/PNG/WEBP, max 10MB. Validate on client before sending.

---

## Backend — Detailed Implementation

### Express Server Setup (`server/src/index.ts`)

```typescript
import express from 'express';
import cors from 'cors';
import { showroomsRouter } from './routes/showrooms.routes';
import { doorsRouter } from './routes/doors.routes';
import { visualizerRouter } from './routes/visualizer.routes';
import { configRouter } from './routes/config.routes';
import { errorMiddleware } from './middleware/error.middleware';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: '20mb' }));

app.use('/api/showrooms', showroomsRouter);
app.use('/api/doors', doorsRouter);
app.use('/api/visualizer', visualizerRouter);
app.use('/api/config', configRouter);
app.use(errorMiddleware);

app.listen(process.env.PORT || 5000);
```

### API Endpoints

#### Showrooms
```
GET    /api/showrooms              → list all showrooms
GET    /api/showrooms/:id          → get showroom by ID
POST   /api/showrooms              → create showroom [ADMIN]
PUT    /api/showrooms/:id          → update showroom [ADMIN]
DELETE /api/showrooms/:id          → delete showroom [ADMIN]
```

#### Doors
```
GET    /api/doors                  → list doors (query: ?showroomId=, ?featured=true)
GET    /api/doors/:id              → get door by ID
POST   /api/doors                  → create door [ADMIN]
PUT    /api/doors/:id              → update door [ADMIN]
DELETE /api/doors/:id              → delete door [ADMIN]
```

#### Visualizer
```
POST   /api/visualizer/compose     → AI image compositing (public)
```

#### Config
```
GET    /api/config                 → get brand config (public)
PUT    /api/config                 → update brand config [ADMIN]
```

Admin routes are protected by `authMiddleware` which verifies the Firebase ID token from the `Authorization: Bearer <token>` header.

---

### Gemini Image Compositing Service

**File:** `server/src/services/gemini.service.ts`

```typescript
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function composeDoorIntoRoom(
  doorImageBase64: string,      // PNG of the door, ideally on a clean background
  roomImageBase64: string,      // The user's room photo
  doorName: string
): Promise<string> {            // Returns base64 of the result image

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

  // Extract image from response
  const response = result.response;
  const imagePart = response.candidates?.[0]?.content?.parts?.find(
    p => p.inlineData?.mimeType?.startsWith('image/')
  );

  if (!imagePart?.inlineData?.data) {
    throw new Error('Gemini did not return an image. Try rephrasing or re-uploading.');
  }

  return imagePart.inlineData.data; // base64 string
}
```

**Visualizer Controller:**
```typescript
// POST /api/visualizer/compose
export async function compose(req: Request, res: Response, next: NextFunction) {
  try {
    const { doorId, roomImageBase64 } = req.body;

    if (!doorId || !roomImageBase64) {
      return res.status(400).json({ error: 'doorId and roomImageBase64 are required' });
    }

    // 1. Fetch door from Firestore
    const door = await getDoorById(doorId);
    if (!door) return res.status(404).json({ error: 'Door not found' });

    // 2. Download door image from Firebase Storage and convert to base64
    const doorImageBase64 = await fetchImageAsBase64(door.imageUrl);

    // 3. Call Gemini
    const resultBase64 = await composeDoorIntoRoom(doorImageBase64, roomImageBase64, door.name);

    res.json({
      success: true,
      resultImage: `data:image/jpeg;base64,${resultBase64}`,
      doorName: door.name
    });

  } catch (error) {
    next(error);
  }
}
```

---

## Admin Dashboard

### Firebase Auth
- Admin login uses Firebase Email/Password Auth
- On login → get Firebase ID token → store in memory (not localStorage)
- All admin API requests send `Authorization: Bearer <idToken>` header
- Token refreshed automatically via Firebase SDK

### Admin Pages

#### `/admin/login`
- Email + password form, Firebase `signInWithEmailAndPassword`
- On success → redirect to `/admin/dashboard`

#### `/admin/dashboard`
- Sidebar: Showrooms | Products | Settings | Logout
- Stats cards: total showrooms, total doors

#### `/admin/showrooms`
- Table: Name, Region, Product Count, Edit/Delete actions
- `+ Add Showroom` → opens a side drawer with: Name, Region, Address, Phone, Image Upload
- Edit → prefills the same drawer
- Delete → confirmation dialog

#### `/admin/products`
- Filter by showroom (dropdown)
- Cards grid: thumbnail + name + showroom tag + Edit/Delete
- `+ Add Door` → drawer with: Name, Description, Showroom (dropdown), Tags (comma-separated), Featured toggle, Image Upload

#### `/admin/settings`
- Form fields: Company Name, Logo Upload (preview), Primary Color (color picker), Accent Color (color picker), Contact Phone, Contact Email, Contact Address
- `Save Changes` → PUT `/api/config`
- On save → call `applyTheme()` immediately so admin sees the change live

---

## Animation Details (Framer Motion)

```typescript
// Shared animation variants — create in src/animations/variants.ts

export const fadeUpVariant = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }
  })
};

export const cardHoverVariant = {
  rest: { scale: 1, boxShadow: '0 2px 8px rgba(0,0,0,0.12)' },
  hover: { scale: 1.02, boxShadow: '0 8px 32px rgba(196,154,60,0.25)' }
};

export const pageTransition = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.35, ease: 'easeOut' }
};
```

Apply `fadeUpVariant` to all grid cards using `custom={index}` for staggered entrance.
Wrap all `<Routes>` with `<AnimatePresence mode="wait">` for page transitions.
Respect `prefers-reduced-motion` by checking `window.matchMedia('(prefers-reduced-motion: reduce)')` and passing `duration: 0` when true.

---

## Environment Variables

**`.env.example` (server):**
```env
PORT=5000
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key

# Firebase Admin SDK
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=your_service_account_email
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_STORAGE_BUCKET=your_project.appspot.com
```

**`.env.example` (client):**
```env
VITE_API_URL=http://localhost:5000
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

---

## Implementation Order

Build in this exact order to avoid blockers:

1. **Firebase setup** — Firestore collections, Storage rules, Auth (one admin user)
2. **Express server skeleton** — routes wired up, middleware in place, Firebase Admin SDK connected
3. **Firestore CRUD** — showrooms and doors CRUD endpoints fully working
4. **Config endpoint** — GET and PUT brand config
5. **Frontend base** — Vite + React + Router + Tailwind + theme system wired to `/api/config`
6. **Public pages** — Home, Showrooms, ShowroomDetail, DoorDetail
7. **Gemini service** — `composeDoorIntoRoom` tested standalone with a hardcoded test image
8. **Visualizer page** — full flow from door selection to result display
9. **Admin dashboard** — login, showrooms CRUD, products CRUD, settings
10. **Polish** — Framer Motion animations, responsive breakpoints, loading skeletons, error states

---

## Important Notes for the Agent

- **Never hardcode** company name, colors, or contact info. Every such value must come from the `/api/config` endpoint loaded at app startup.
- The **door image used for Gemini** should ideally be on a clean white or transparent background for best compositing results. Note this requirement in the admin dashboard when uploading door images.
- The Gemini result is **non-deterministic** — if the API returns a text-only response instead of an image (which can happen), catch it gracefully and show a user-friendly error: "We couldn't generate a preview this time. Please try again or use a clearer photo of the doorway."
- **Firebase Storage rules** for the admin: only authenticated users (Firebase Auth) can write. Public reads allowed for `showrooms/` and `doors/` prefixes.
- **Image size limits**: validate on client (max 10MB) AND on server (express `json limit: '20mb'` covers base64 overhead).
- Keep the admin dashboard at `/admin/*` completely separate from public routing — different layout, different auth guard HOC.
- Use `React.lazy` + `Suspense` for all admin pages so they are not bundled into the public-facing JS.