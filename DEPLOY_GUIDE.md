# 🚀 دليل نشر KNM Doors-Tec على Vercel

## 🔄 ما تم تجهيزه مسبقاً (جاهز للرفع)

| الملف | الغرض |
|-------|-------|
| `api/index.ts` | السيرفر Express كـ serverless function |
| `vercel.json` | تكوين Vercel (build + routes) |
| `.gitignore` | تجاهل `node_modules/`, `dist/`, `.env` |
| `.env.example` | قالب المتغيرات (بدون API Keys) |
| `client/.env.example` | قالب متغيرات العميل |

> **ملاحظة**: ملف `server/.env` تم حذفه من git tracking لأسباب أمنية. API Keys تضاف يدوياً في Vercel Dashboard.

---

## 📋 الخطوات من البداية

### الخطوة 1: إنشاء المستودع على GitHub
1. افتح https://github.com/new
2. **Repository name**: `knm-doors-tec`
3. **Public** أو **Private** — حسب رغبتك
4. لا تؤشر على "Initialize with README"
5. اضغط **Create repository**

### الخطوة 2: رفع الكود (نفّذ في Terminal)

```bash
# سطر一条
git init
git branch -m master main
git remote add origin https://github.com/lprof7/knm-doors-tec.git
git add -A
git commit -m "Initial commit"
git push -u origin main
```

### الخطوة 3: رفع التعديلات الجديدة (بعد إضافة api/ و vercel.json)

```bash
git add -A
git commit -m "Add Vercel deployment files"
git push
```

---

## 🖥️ النشر على Vercel Dashboard

### الخطوة 1: الدخول إلى Vercel
1. افتح https://vercel.com
2. سجّل الدخول بحساب GitHub (اضغط **Continue with GitHub**)
3. اسمح بالصلاحيات المطلوبة

### الخطوة 2: استيراد المشروع
1. من Dashboard، اضغط على **Add New...** → **Project**
2. ستظهر قائمة بمستودعات GitHub
3. ابحث عن `knm-doors-tec` واضغط **Import**

> ⚠️ إذا لم يظهر المستودع:
>   1. اذهب إلى https://github.com/settings/installations
>   2. اختر Vercel
>   3. اضغط **Configure** → أضف `knm-doors-tec`
>   4. ارجع لـ Vercel وحدّث الصفحة

### الخطوة 3: إعدادات المشروع
في صفحة **Configure Project**:

| الخانة | القيمة |
|--------|--------|
| **Framework Preset** | **Other** (سيقرأ `vercel.json`) |
| **Root Directory** | `./` (افتراضي) |
| **Build and Output Settings** | اترك كل شيء فارغاً |

### الخطوة 4: إضافة Environment Variables
انزل إلى قسم **Environment Variables** وأضف:

| الاسم | القيمة |
|------|--------|
| `REPLICATE_API_KEY` | `r8_8gJhR0vBbkI4regB2pFrLs5lxfoW1HV2ZAakJ` |
| `GEMINI_API_KEY` | اتركها فارغة (اختياري) |
| `CLIENT_URL` | ضع رابط Vercel بعد النشر (مثلاً `https://knm-doors-tec.vercel.app`) |

### الخطوة 5: النشر 🚀
1. اضغط **Deploy** (الزر الأخضر)
2. انتظر 2-3 دقائق
3. ستظهر شاشة خضراء: **"Congratulations! Your project is deployed successfully"**
4. اضغط **Continue to Dashboard**
5. سترى الرابط (مثل: `https://knm-doors-tec.vercel.app`)

---

## ✅ اختبار الموقع

افتح الروابط التالية في المتصفح:

| الرابط | النتيجة المتوقعة |
|--------|-----------------|
| `https://knm-doors-tec.vercel.app/` | الموقع الرئيسي يظهر |
| `https://knm-doors-tec.vercel.app/api/doors` | JSON بالأبواب |
| `https://knm-doors-tec.vercel.app/api/showrooms` | JSON بالصالات |
| `https://knm-doors-tec.vercel.app/api/config` | JSON بالإعدادات |
| `https://knm-doors-tec.vercel.app/images/door1.jpg` | صورة الباب |

---

## 🔄 إعادة النشر بعد التعديلات

كل ما تدفع تغييرات لـ GitHub (`git push`)، Vercel يعيد نشر الموقع تلقائياً.

### نشر يدوي (إذا أردت):
1. افتح Vercel Dashboard → `knm-doors-tec`
2. اذهب إلى **Deployments**
3. اضغط على **...** → **Redeploy**

---

## 🌐 ربط نطاق مخصص (Domain)

### شراء نطاق من Vercel:
1. Dashboard → `knm-doors-tec` → **Settings** → **Domains**
2. اكتب اسم النطاق (مثال: `knm-doors-tec.com`)
3. اتبع التعليمات

### ربط نطاق موجود:
1. في **Domains** اكتب نطاقك
2. عند مسجل النطاق أضف:
   - **CNAME**: `www` → `cname.vercel-dns.com`
   - **A Records**: `@` → `76.76.21.21` و `@` → `76.76.21.98`

---

## 💰 تكاليف Replicate

| العنصر | التكلفة |
|--------|---------|
| **رصيد مجاني** | $5 (عند التسجيل) |
| **كل استخدام** | $0.06 (موديل pro) |
| **عدد الاستخدامات المجانية** | ~83 صورة |
| **بعد النفاذ** | لازم تضيف بطاقة دفع |

إذا نفذ الرصيد، ارجع لـ `flux-kontext-dev` (مجاني) بدل `flux-kontext-pro`:
```
عدل الموديل في server/src/services/replicate.service.ts من
'black-forest-labs/flux-kontext-pro' إلى
'black-forest-labs/flux-kontext-dev'
```

---

## 🐛 مشاكل وحلول

| المشكلة | الحل |
|---------|------|
| 404 بعد النشر | تأكد من `vercel.json` Routes |
| Module not found | أضف `installCommand` في Vercel Settings |
| API Keys لا تعمل | أضفها في Environment Variables (ليس في `.env`) |
| الصور لا تظهر | تأكد من مسار `/images/` في `vercel.json` |
| Replicate Connection refused | تأكد من `REPLICATE_API_KEY` في Vercel |

---

**آخر تحديث: 2026-07-05**
