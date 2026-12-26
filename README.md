# IRON ZONE — منطقة الحديد (v1.2.0)

مشروع متكامل يتكوّن من:
1. **لعبة Battle Royale ثلاثية الأبعاد** مبنية بمحرك **Three.js + WebGL** (`play.html`).
2. **موقع رسمي عربي/إنجليزي** لعرض اللعبة وتثبيتها وتحميل حزمها (`index.html`).
3. **دعم PWA كامل** للتثبيت المباشر على الكمبيوتر والجوال واللعب بدون إنترنت.
4. **حزم تحميل رسمية (ZIP)** جاهزة للنشر داخل `public/downloads/` و`dist/downloads/`.

## الأوامر الأساسية

```bash
npm install
npm run dev        # تشغيل محلي للتطوير
npm run build      # بناء النسخة النهائية في مجلد dist/
npm run package    # إنشاء حزم ZIP (ويب بدون إنترنت + Electron + Capacitor) وحساب SHA-256
```

## النشر الرسمي للجمهور
ارفع مجلد `dist/` بعد تنفيذ `npm run build && npm run package` إلى أي استضافة HTTPS مثل:
- **Cloudflare Pages**
- **Vercel**
- **Netlify**
- **GitHub Pages**

بعد النشر عبر HTTPS، سيتمكن أي شخص من:
- اللعب مباشرة في المتصفح
- تثبيت اللعبة كتطبيق على Android / iOS / Desktop (PWA)
- تحميل حزم ZIP النظيفة مع التحقق من بصمة SHA-256
