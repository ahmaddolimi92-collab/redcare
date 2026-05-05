const fs = require("fs")
const path = require("path")
const { execSync } = require("child_process")

const projectRoot = process.cwd()
const lockPath = path.join(projectRoot, ".next", "dev", "lock")

function killProjectNextDevOnWindows() {
  if (process.platform !== "win32") return

  const escapedRoot = projectRoot.replace(/\\/g, "\\\\")
  const command =
    `$project='${escapedRoot}'; ` +
    "Get-CimInstance Win32_Process | " +
    "Where-Object { $_.Name -eq 'node.exe' -and $_.CommandLine -like '*next dev*' -and $_.CommandLine -like ('*' + $project + '*') } | " +
    "ForEach-Object { Stop-Process -Id $_.ProcessId -Force }"

  try {
    execSync(`powershell -NoProfile -ExecutionPolicy Bypass -Command "${command}"`, {
      stdio: "ignore",
    })
  } catch {
    // Ignore if no matching process exists.
  }
}

function removeNextLock() {
  try {
    if (fs.existsSync(lockPath)) {
      fs.rmSync(lockPath, { force: true })
      console.log("Removed stale .next/dev/lock")
    }
  } catch {
    // Ignore cleanup failures; next dev will report any real issue.
  }
}

killProjectNextDevOnWindows()
removeNextLock()
