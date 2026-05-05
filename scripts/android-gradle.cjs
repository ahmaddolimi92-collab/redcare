const fs = require("fs");
const path = require("path");
const { spawnSync, execFileSync } = require("child_process");

const androidDir = path.resolve(__dirname, "..", "android");
const gradlewBat = path.join(androidDir, "gradlew.bat");
const taskArgs = process.argv.slice(2);

if (!fs.existsSync(gradlewBat)) {
  console.error("android/gradlew.bat not found:", gradlewBat);
  process.exit(1);
}

/** Windows: Gradle/JVM غالباً يفسدون المسارات غير ASCII؛ نستخدم المسار القصير 8.3 */
function windowsShortPath(longPath) {
  try {
    const escaped = longPath.replace(/'/g, "''");
    const ps = `(New-Object -ComObject Scripting.FileSystemObject).GetFolder('${escaped}').ShortPath`;
    const out = execFileSync("powershell.exe", ["-NoProfile", "-STA", "-Command", ps], {
      encoding: "utf8",
      windowsHide: true,
      maxBuffer: 1024 * 1024,
    });
    const short = out.trim().split(/\r?\n/).filter(Boolean).pop();
    if (short && fs.existsSync(path.join(short, "gradle", "wrapper", "gradle-wrapper.jar"))) {
      return short;
    }
  } catch {
    // ignore
  }
  return longPath;
}

function javaMajorFromVersionOutput(text) {
  const m = text.match(/version "?(\d+)(?:\.(\d+))?/);
  if (!m) return 0;
  if (m[1] === "1" && m[2]) return parseInt(m[2], 10);
  return parseInt(m[1], 10);
}

function javaHomeMajor(javaHome) {
  const javaExe = path.join(javaHome, "bin", process.platform === "win32" ? "java.exe" : "java");
  if (!fs.existsSync(javaExe)) return 0;
  const r = spawnSync(javaExe, ["-version"], { encoding: "utf8" });
  const text = `${r.stderr || ""}${r.stdout || ""}`;
  return javaMajorFromVersionOutput(text);
}

/** AGP 8.x يحتاج JVM 11+؛ غالباً الجهاز يضبط JAVA_HOME على Java 8 */
function resolveJavaHomeForAndroid() {
  const pf = process.env["ProgramFiles"] || "C:\\Program Files";
  const candidates = [];

  if (process.platform === "win32") {
    candidates.push(path.join(pf, "Android", "Android Studio", "jbr"));
    candidates.push("C:\\Program Files\\Android\\Android Studio\\jbr");
    const javaRoot = path.join(pf, "Java");
    if (fs.existsSync(javaRoot)) {
      for (const name of fs.readdirSync(javaRoot)) {
        if (/^jdk-/.test(name)) candidates.push(path.join(javaRoot, name));
      }
    }
    const ms = path.join(pf, "Microsoft");
    if (fs.existsSync(ms)) {
      for (const name of fs.readdirSync(ms)) {
        if (/^jdk-/.test(name)) candidates.push(path.join(ms, name));
      }
    }
  } else if (process.platform === "darwin") {
    candidates.push("/Applications/Android Studio.app/Contents/jbr/Contents/Home");
  }

  if (process.env.JAVA_HOME) {
    candidates.push(process.env.JAVA_HOME);
  }

  let best = null;
  let bestMajor = 0;
  for (const home of candidates) {
    if (!home || !fs.existsSync(home)) continue;
    const major = javaHomeMajor(home);
    if (major >= 11 && major > bestMajor) {
      bestMajor = major;
      best = home;
    }
  }
  return best;
}

let cwd = androidDir;
if (process.platform === "win32") {
  cwd = windowsShortPath(androidDir);
  if (cwd !== androidDir) {
    console.log("Gradle cwd (short path):", cwd);
  }
}

if (!fs.existsSync(path.join(cwd, "gradle", "wrapper", "gradle-wrapper.jar"))) {
  console.error("gradle-wrapper.jar not found under:", cwd);
  console.error(
    "انقل المشروع إلى مجلد باسم إنجليزي فقط (مثل C:\\dev\\medcare) أو فعّل أسماء المسارات القصيرة 8.3 على NTFS."
  );
  process.exit(1);
}

const env = { ...process.env };
const jdkHome = resolveJavaHomeForAndroid();
if (jdkHome) {
  env.JAVA_HOME = jdkHome;
  const sep = path.delimiter;
  env.PATH = path.join(jdkHome, "bin") + sep + (env.PATH || "");
  console.log("Using JAVA_HOME for Gradle:", jdkHome);
} else {
  console.error(
    "لم يُعثر على JDK 11 أو أحدث. ثبّت Android Studio (يأتي مع JBR) أو JDK 17، أو عيّن JAVA_HOME يدوياً."
  );
  process.exit(1);
}

const gradlewCmd = process.platform === "win32" ? "gradlew.bat" : "./gradlew";
const code = spawnSync(gradlewCmd, taskArgs, {
  cwd,
  stdio: "inherit",
  shell: true,
  env,
});

if (code.error) {
  console.error(code.error);
  process.exit(1);
}
process.exit(code.status === 0 ? 0 : code.status ?? 1);
