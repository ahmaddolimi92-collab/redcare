const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const nextDir = path.join(root, ".next");
const outIndex = path.join(nextDir, "index.html");
const serverIndex = path.join(nextDir, "server", "app", "index.html");

if (!fs.existsSync(nextDir)) {
  console.warn("ensure-capacitor-index: .next missing (run next build first).");
  process.exit(0);
}

if (!fs.existsSync(serverIndex)) {
  console.warn("ensure-capacitor-index: .next/server/app/index.html missing — skip.");
  process.exit(0);
}

fs.copyFileSync(serverIndex, outIndex);
console.log("ensure-capacitor-index: wrote .next/index.html (for npx cap sync when no CAP_SERVER_URL).");
