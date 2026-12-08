# مُربَّع — رموز QR بدون إنترنت

مولّد رموز QR عربي بالكامل، يعمل بدون إنترنت وبدون حساب. ثلاثة أنواع: نص/رابط، شبكة واي فاي (SSID + كلمة سر + تشفير)، وجهة اتصال (vCard). الرمز بيتحدّث وأنت بتكتب، وتنزّله PNG أو SVG. مفيش أي رفع لأي سيرفر.

## التشغيل
python3 -m http.server 8080 ثم افتح http://localhost:8080

## الملفات
- index.html — الواجهة.
- app.js — بناء المحتوى وتوليد الرمز والتنزيل.
- qrcode.js — مكتبة qrcode-generator (MIT) كما هي.
- murabba.css — طبقة التطبيق فوق نظام «نَوى».
- sw.js — عامل خدمة بكاش murabba-*.
- manifest.webmanifest + icon.svg — التثبيت.
- LICENSE — رخصة MIT للمكتبة. NOTICE — قائمة التغييرات.

## الترخيص
كود الواجهة © مُربَّع contributors. مكتبة QR تحت MIT (انظر LICENSE وNOTICE).
