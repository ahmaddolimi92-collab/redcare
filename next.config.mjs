import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  outputFileTracingRoot: path.join(__dirname),
  async redirects() {
    return [
      { source: "/ai-chat", destination: "/ai/chat", permanent: false },
      { source: "/lab-analyzer", destination: "/ai/lab", permanent: false },
      { source: "/health-insights", destination: "/ai/insights", permanent: false },
      { source: "/symptom-checker", destination: "/ai/symptoms", permanent: false },
    ];
  },
};

export default nextConfig;
