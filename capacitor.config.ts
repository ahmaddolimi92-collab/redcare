import path from "path";
import { config as loadEnv } from "dotenv";
import type { CapacitorConfig } from "@capacitor/cli";

loadEnv({ path: path.join(__dirname, ".env.local") });
loadEnv({ path: path.join(__dirname, ".env") });

const liveReloadUrl = process.env.CAP_SERVER_URL?.trim();

/**
 * - إن عرّفت `CAP_SERVER_URL` في `.env.local` (مثل `http://192.168.1.7:3000`) يحمّل التطبيق الواجهة من
 *   جهازك حيث يعمل `npm run dev:fullstack` (نفس شبكة الـ Wi‑Fi، المنفذ 3000).
 * - إن لم تعرّفه، لا يُستخدم `server.url` (لا عنوان 192.168.1.100 ثابت). بعد `npm run build` يُنشأ
 *   `.next/index.html` لاجتياز `cap sync`؛ للتجربة الكاملة على الموبايل غالباً تحتاج الرابط أعلاه.
 */
const config: CapacitorConfig = {
  appId: "com.medcare.app",
  appName: "MedCare",
  webDir: ".next",
  ...(liveReloadUrl
    ? {
        server: {
          url: liveReloadUrl,
          cleartext: true,
          androidScheme: "http",
        },
      }
    : {}),
};

export default config;
