# إكسل يتكلم | Excel Talks

داشبورد ذكي بالعربي: ارفع ملف إكسل أو CSV، يطلع لك داشبورد تلقائي خلال ثواني، واسأل بياناتك بالعربي بالذكاء الاصطناعي.

An Arabic smart dashboard: upload an Excel or CSV file, get an automatic dashboard in seconds, and ask your data questions in Arabic using AI.

## المميزات | Features
- رفع ملفات Excel و CSV بالسحب والإفلات، وقراءتها داخل المتصفح.
- اكتشاف تلقائي لأنواع الأعمدة (أرقام، تواريخ، نصوص).
- مؤشرات رئيسية ورسوم بيانية: خطي حسب الشهر، أعمدة، ودائري.
- «اسأل بياناتك»: أسئلة بالعربي وإجابات مبنية على بياناتك.
- بيانات تجريبية للتجربة السريعة، وتصميم يناسب الجوال.

## التقنيات | Tech Stack
TanStack Start · React · TypeScript · Tailwind CSS · Recharts · SheetJS (xlsx) · Vercel AI SDK

## التشغيل | Getting Started
```sh
npm install
npm run dev
```
ميزة الأسئلة تحتاج متغير البيئة `AI_API_KEY` (مفتاح مجاني من Google AI Studio يكفي). اختيارياً: `AI_BASE_URL` و `AI_MODEL` لأي مزوّد متوافق مع OpenAI.
The AI question feature needs the `AI_API_KEY` environment variable (a free Google AI Studio key works). Optionally set `AI_BASE_URL` and `AI_MODEL` for any OpenAI-compatible provider.

## هيكل المشروع | Structure
- `src/routes/index.tsx` — الصفحة والداشبورد ومربع الأسئلة
- `src/lib/analyze.ts` — تحليل البيانات وتجميعها
- `src/lib/ask.functions.ts` و `src/lib/ai.server.ts` — استدعاء الذكاء الاصطناعي من الخادم

---

تم تصميمه من قبل LAMIA ALSHAMMARI
