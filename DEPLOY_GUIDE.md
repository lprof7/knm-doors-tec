# 🚀 دليل نشر مشروع KNM Doors-Tec على Vercel

## 📋 المحتويات
- [الجزء 1: رفع الكود إلى GitHub](#الجزء-1-رفع-الكود-إلى-github)
- [الجزء 2: نشر السيرفر (Backend) على Vercel](#الجزء-2-نشر-السيرفر-backend-على-vercel)
- [الجزء 3: نشر العميل (Frontend) على Vercel](#الجزء-3-نشر-العميل-frontend-على-vercel)
- [الجزء 4: ربط النطاق (Domain)](#الجزء-4-ربط-النطاق-domain)
- [الجزء 5: تشغيل Replicate API](#الجزء-5-تشغيل-replicate-api)

---

## الجزء 1: رفع الكود إلى GitHub

### ✅ المتطلبات القبلية
- حساب على GitHub (أنشئه من https://github.com/signup)
- حساب على Vercel (أنشئه من https://vercel.com/signup — يُمكنك الدخول بحساب GitHub)

### الخطوة 1: إنشاء المستودع على GitHub (تم)
1. افتح https://github.com/new
2. في حقل **Repository name** اكتب: `knm-doors-tec`
3. اختَر **Public** (عام) أو **Private** (خاص) حسب رغبتك
4. اترك "Initialize with README" غير مُحدد
5. اضغط **Create repository**

### الخطوة 2: رفع الكود من جهازك (تم)

افتح **Git Bash** أو **Terminal** في مجلد المشروع، ثم شغّل:

```bash
# تهيئة git (مرة واحدة)
git init

# إعادة تسمية الفرع إلى main
git branch -m master main

# إضافة remote
git remote add origin https://github.com/lprof7/knm-doors-tec.git

# إضافة جميع الملفات ورفعها
git add -A
git commit -m "Initial commit"
git push -u origin main
```

---

## الجزء 2: نشر السيرفر (Backend) على Vercel

### 🧠 الفكرة
سنستخدم **Vercel Serverless Functions** لتشغيل Express API داخل دوال serverless. هكذا السيرفر يعيش في نفس منصة Vercel مع الموقع بدون need لسيرفر منفصل.

### الخطوة 1: إنشاء ملف `api/index.ts`

في مجلد **root** (جذر المشروع، نفس مكان `client/` و `server/`)، أنشئ مجلد باسم `api/`، وفيه ملف `index.ts`:

```
project/
├── api/
│   └── index.ts          ← هنا نضع السيرفر
├── client/
├── server/
├── shared/
└── vercel.json           ← ملف تكوين Vercel
```

افتح `api/index.ts` واكتب:

```typescript
import express from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../server/.env') });

// Import routes
import { showroomsRouter } from '../server/src/routes/showrooms.routes';
import { doorsRouter } from '../server/src/routes/doors.routes';
import { configRouter } from '../server/src/routes/config.routes';
import { visualizerRouter } from '../server/src/routes/visualizer.routes';
import { errorMiddleware } from '../server/src/middleware/error.middleware';

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

// Static images
app.use('/images', express.static(path.join(__dirname, '../server/data/images')));

// Routes
app.use('/api/showrooms', showroomsRouter);
app.use('/api/doors', doorsRouter);
app.use('/api/config', configRouter);
app.use('/api/visualizer', visualizerRouter);

// Error handling
app.use(errorMiddleware);

export default app;
```

**ملاحظة مهمة**: لا تستعمل `app.listen()`. Vercel يتعامل مع Express كـ serverless function، يكفي `export default app`.

### الخطوة 2: إنشاء ملف `vercel.json`

في مجلد **root**، أنشئ `vercel.json`:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "api/index.ts",
      "use": "@vercel/node"
    },
    {
      "src": "client/package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist"
      }
    }
  ],
  "routes": [
    { "src": "/api/(.*)", "dest": "api/index.ts" },
    { "src": "/images/(.*)", "dest": "api/index.ts" },
    { "src": "/(.*)", "dest": "client/$1" }
  ]
}
```

#### شرح الـ `vercel.json`:
| السطر | المعنى |
|-------|--------|
| `builds[0]` | يبني السيرفر (Express) كـ serverless function |
| `builds[1]` | يبني العميل (React) كموقع ثابت |
| `routes[0]` | أي طلب يبدأ بـ `/api/` يذهب للسيرفر |
| `routes[1]` | أي طلب يبدأ بـ `/images/` يذهب للسيرفر (صور الأبواب) |
| `routes[2]` | أي طلب آخر يذهب للموقع (React Router يعالج routing) |

### الخطوة 3: تعديل `client/vite.config.ts`

افتح `client/vite.config.ts` وغير proxy الـ API:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
  // ⬇️ أضف هذا السطر:
  base: '/',
});
```

### الخطوة 4: تحديث `client/package.json`

تأكد أن `build` script هو:

```json
"scripts": {
  "build": "tsc -b && vite build",
  "dev": "vite"
}
```

وأن `client/` تحتوي على `vercel.json` أو سنعتمد على الـ root `vercel.json`.

### الخطوة 5: رفع التغييرات إلى GitHub

```bash
git add -A
git commit -m "Add Vercel configuration"
git push
```

### 🖥️ النشر على Vercel (واجهة المستخدم)

1. افتح https://vercel.com/new
2. اختر **Continue with GitHub** إذا لم تكن متصلاً
3. سترى قائمة بمستودعاتك — ابحث عن `knm-doors-tec` وانقر **Import**

   > ⚠️ إذا لم يظهر المستودع، ارجع لـ Vercel → Settings → Git Provider → **Adjust GitHub App Permissions** → اختر `lprof7` → أعطِ صلاحية الوصول للمستودع

4. **Configure Project** — ستظهر هذه الشاشة:

   | الخانة | القيمة |
   |--------|--------|
   | **Framework Preset** | اختر **Other** (لأن الـ `vercel.json` يتولى كل شيء) |
   | **Root Directory** | اتركها `./` (نقطة) — لأنه `vercel.json` في الجذر |
   | **Build Command** | اتركها فارغة (Vercel يقرأها من `vercel.json`) |
   | **Output Directory** | اتركها فارغة |
   | **Install Command** | اتركها فارغة |

5. انزل إلى قسم **Environment Variables** وأضف:

   | الاسم | القيمة |
   |------|--------|
   | `GEMINI_API_KEY` | المفتاح الموجود في `server/.env` (اختياري) |
   | `REPLICATE_API_KEY` | `r8_8gJhR0vBbkI4regB2pFrLs5lxfoW1HV2ZAakJ` |
   | `CLIENT_URL` | ضع `https://knm-doors-tec.vercel.app` (اتركها فارغة مؤقتاً) |

   > ⚠️ **ملاحظة أمان**: لا تنشر `GEMINI_API_KEY` أو `REPLICATE_API_KEY` في الكود المصدري! ضعها فقط في Environment Variables على Vercel.

6. اضغط **Deploy** 🚀

7. انتظر دقيقة أو دقيقتين... ستظهر رسالة خضراء: **"Congratulations! Your project is deployed successfully"**

8. انقر **Continue to Dashboard** ثم افتح الرابط (مثلاً: `https://knm-doors-tec.vercel.app`)

### اختبار النشر

- افتح `https://knm-doors-tec.vercel.app/api/doors` — يجب أن ترى JSON بالأبواب
- افتح `https://knm-doors-tec.vercel.app/` — يجب أن يظهر الموقع
- افتح `https://knm-doors-tec.vercel.app/api/visualizer/replicate-compose` — يجب أن يعمل الـ visualizer

---

## الجزء 3: نشر العميل (Frontend) فقط على Vercel (طريقة بديلة)

إذا أردت نشر السيرفر على خدمة أخرى (مثل Railway أو Render) والعميل فقط على Vercel:

### الخطوة 1: إنشاء مشروع منفصل على Vercel

1. اذهب إلى https://vercel.com/new
2. اختر `knm-doors-tec` 
3. في **Root Directory** اختر `client/`
4. **Framework Preset**: سيتم اكتشاف Vite تلقائياً ✅
5. **Build Command**: `npm run build`
6. **Output Directory**: `dist`
7. **Environment Variables**:

   | الاسم | القيمة |
   |------|--------|
   | `VITE_API_URL` | رابط السيرفر (مثل `https://your-api.onrender.com`) |

### الخطوة 2: تعديل `client/src/services/api.ts`

استخدم `VITE_API_URL` بدلاً من proxy:

```typescript
const baseURL = import.meta.env.VITE_API_URL || '/api';
```

### الخطوة 3: نشر السيرفر على Railway (أو Render)

#### على Railway:
1. افتح https://railway.app/new
2. اختر **Deploy from GitHub repo**
3. اختر `knm-doors-tec`
4. في **Root Directory** اكتب `server/`
5. **Start Command**: `npm run start`
6. أضف Environment Variables من `server/.env`

---

## الجزء 4: ربط النطاق (Domain) — اختياري

### شراء نطاق من Vercel

1. في **Dashboard** → **knm-doors-tec** → **Settings** → **Domains**
2. اكتب اسم النطاق (مثل `knm-doors-tec.com`)
3. اتبع التعليمات لشرائه ($10-20/سنة)

### ربط نطاق موجود

1. في **Domains Settings** اكتب نطاقك
2. عدّل **DNS records** عند مسجل النطاق:
   - أضف **CNAME record**: `www` ← `cname.vercel-dns.com`
   - أضف **A records** (للنطاق الجذر):
     - `@` ← `76.76.21.21`
     - `@` ← `76.76.21.98`

---

## الجزء 5: تشغيل Replicate API

### هل سيعمل مجاناً؟

حالة `REPLICATE_API_KEY` التي استعملتها (`r8_8gJhR0vBbkI4regB2pFrLs5lxfoW1HV2ZAakJ`):

- **Replicate يعطي $5 مجاناً** للمستخدمين الجدد
- كل استخدام لـ `flux-kontext-pro` يكلف **$0.06**
- مع $5 تقدّر تجرب **~83 مرة مجاناً**
- بعد نفاذ الرصيد، لازم تضيف **بطاقة دفع** في https://replicate.com/account/billing

### إذا ما زال عندك رصيد

فقط ضع `REPLICATE_API_KEY` في **Environment Variables** على Vercel (كما شرحنا أعلاه) وشغّل.

---

## 🧹 تنظيف الملفات قبل النشر

### ملف `.gitignore` (موجود بالفعل)

تأكد أن `.gitignore` يحتوي على:

```
node_modules/
dist/
.env
*.log
.DS_Store
```

### ملف `server/.env` (لا ترفعه أبداً!)

تأكد أنه مضمن في `.gitignore`. الملفات التي لا ترفع:

| الملف | السبب |
|-------|-------|
| `server/.env` | يحتوي على API Keys |
| `node_modules/` | كبير جداً (يتم تثبيته أثناء النشر) |
| `client/dist/` | يتم بناؤه أثناء النشر |

---

## ⚠️ مشاكل وحلول شائعة

### المشكلة: 404 بعد النشر
**الحل**: تأكد من `vercel.json` أن `routes` صحيحة. اختبر `/api/doors` أولاً.

### المشكلة: "Module not found"
**الحل**: في إعدادات Vercel → **Install Command** ضع:
```
cd client && npm install && cd ../server && npm install && cd ..
```

### المشكلة: "Connection refused" مع Replicate
**الحل**: تأكد من وجود `REPLICATE_API_KEY` في Environment Variables على Vercel.

### المشكلة: الصور لا تظهر
**الحل**: تأكد أن المسار `/images/` موجه إلى `api/index.ts` في `vercel.json`.

---

## ✅ مراجعة نهائية

قبل أن تفتح الموقع، تحقق من هذه النقاط:

- [ ] `vercel.json` موجود في جذر المشروع
- [ ] `REPLICATE_API_KEY` مضاف في Environment Variables على Vercel
- [ ] الصور موجودة في `server/data/images/`
- [ ] `api/index.ts` موجود ويستورد كل المسارات
- [ ] `client/vite.config.ts` يحتوي `base: '/'`
- [ ] الموقع يعمل محلياً قبل النشر (`npm run dev` في كلا المجلدين)

---

**تم إعداد هذا الدليل في 2026-07-05 — KNM Doors-Tec Luxury Visualizer**
