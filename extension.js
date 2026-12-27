// The extension starts "sidera lsp" and lets it speak with VS Code. What it
// knows of courses is in sidera, so it always fits the sidera that is installed.
const vscode = require("vscode");
const { LanguageClient, RevealOutputChannelOn } = require("vscode-languageclient/node");

let client;

// start starts the server that the settings name. In a folder that nobody
// trusts it does nothing: the server starts the plugins that a project pins.
async function start() {
  if (!vscode.workspace.isTrusted || client) return;
  const command = vscode.workspace.getConfiguration("sidera").get("path") || "sidera";
  client = new LanguageClient(
    "sidera",
    "sidera",
    { command, args: ["lsp"] },
    {
      documentSelector: [{ scheme: "file", language: "starlark" }],
      markdown: { isTrusted: false, supportHtml: false },
      revealOutputChannelOn: RevealOutputChannelOn.Never,
      synchronize: { fileEvents: vscode.workspace.createFileSystemWatcher("**/{*.star,sidera.lock,sidera.yaml}") },
    },
  );
  try {
    await client.start();
  } catch (err) {
    const broken = client;
    client = undefined;
    await broken.dispose().catch(() => {});
    vscode.window.showErrorMessage(`sidera: "${command} lsp" does not start: ${err.message}. Install a sidera that has the command lsp, or set sidera.path.`);
  }
}

// stop ends the server, if it runs.
async function stop() {
  const running = client;
  client = undefined;
  await running?.dispose();
}

// restart is for a new sidera, or a new path to it.
async function restart() {
  await stop();
  await start();
}

exports.activate = async (context) => {
  context.subscriptions.push(
    vscode.commands.registerCommand("sidera.restart", restart),
    vscode.workspace.onDidGrantWorkspaceTrust(start),
    vscode.workspace.onDidChangeConfiguration((e) => e.affectsConfiguration("sidera.path") && restart()),
  );
  await start();
};

exports.deactivate = stop;
