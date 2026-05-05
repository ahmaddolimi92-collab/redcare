# تحويل الموقع إلى تطبيق موبايل (Android / iOS)

تم ربط المشروع مع Capacitor وإضافة مشاريع Native جاهزة داخل:

- `android`
- `ios`

## 1) تشغيل نسخة الموبايل أثناء التطوير

1. شغّل الواجهة:

```bash
npm run dev:frontend
```

2. حدّث عنوان الخادم الذي سيفتحه التطبيق من الملف `capacitor.config.ts` عبر المتغير:

```bash
CAP_SERVER_URL
```

مثال (IP جهازك داخل الشبكة):

```bash
set CAP_SERVER_URL=http://192.168.1.100:3000
```

3. شغّل التطبيق على أندرويد مباشرة:

```bash
npm run dev:mobile
```

## 2) مزامنة الكود مع المشروع الأصلي

بعد أي تعديل مهم:

```bash
npm run build
npm run mobile:sync
```

## 3) فتح المشروع في Android Studio / Xcode

```bash
npm run mobile:android
npm run mobile:ios
```

## ملاحظات مهمة

- تم تعيين `appId` الحالي إلى `com.medcare.app` ويمكن تغييره حسب اسم الحزمة النهائي.
- نسخة iOS تحتاج macOS + Xcode للبناء والتشغيل.

---

## Expo Go (عرض الموقع داخل تطبيق Expo)

تم إنشاء مشروع Expo منفصل يعرض موقع Next داخل `WebView` ويعمل مع **Expo Go**:

- المجلد: `expo-go-wrapper`

### الإعداد

1. شغّل الموقع من جذر المشروع:

```bash
npm run dev:frontend
```

2. أنشئ ملف `expo-go-wrapper/.env` (يمكنك نسخ `expo-go-wrapper/.env.example`) وضع عنوان الوصول من الهاتف (IP الكمبيوتر + المنفذ 3000):

```env
EXPO_PUBLIC_SITE_URL=http://192.168.1.100:3000
```

3. من جذر المشروع شغّل Expo:

```bash
npm run expo:start
```

أو إذا كان الهاتف على شبكة مختلفة أو واجهت مشاكل اتصال:

```bash
npm run expo:start:tunnel
```

4. امسح رمز QR من تطبيق **Expo Go** على الهاتف.

### ملاحظة

هذا ليس تحويلًا كاملًا لواجهات React Native؛ هو **غلاف WebView** يفتح نفس موقع الويب. لبناء تطبيق أصلي كامل بدون Expo Go استخدم مجلد `android` / `ios` مع Capacitor كما سبق.
