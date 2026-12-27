// Runs suite.js inside a VS Code of its own, on a project that has a course.
// SIDERA names the sidera program.
const { runTests } = require("@vscode/test-electron");
const fs = require("fs");
const os = require("os");
const path = require("path");

const sidera = process.env.SIDERA;
if (!sidera) throw new Error("SIDERA: the path of a sidera with the command lsp");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sidera-vscode-"));
fs.cpSync(path.join(__dirname, "project"), path.join(dir, "project"), { recursive: true });
fs.mkdirSync(path.join(dir, "user", "User"), { recursive: true });
fs.writeFileSync(path.join(dir, "user", "User", "settings.json"), JSON.stringify({ "sidera.path": path.resolve(sidera) }));

runTests({
  extensionDevelopmentPath: path.resolve(__dirname, ".."),
  extensionTestsPath: path.join(__dirname, "suite.js"),
  launchArgs: [path.join(dir, "project"), "--disable-extensions", "--disable-workspace-trust", "--user-data-dir", path.join(dir, "user"), ...(process.env.CI ? ["--no-sandbox"] : [])],
})
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => fs.rmSync(dir, { recursive: true, force: true }));
