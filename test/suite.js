const assert = require("assert");
const vscode = require("vscode");

// eventually waits until fn gives something, for as long as the server needs.
async function eventually(what, fn) {
  for (let i = 0; i < 100; i++) {
    const got = await fn();
    if (got) return got;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`never: ${what}`);
}

exports.run = async () => {
  const root = vscode.workspace.workspaceFolders[0].uri;
  const uri = vscode.Uri.joinPath(root, "main.star");
  const doc = await vscode.workspace.openTextDocument(uri);
  await vscode.window.showTextDocument(doc);
  assert.strictEqual(doc.languageId, "starlark");
  const at = (word) => doc.positionAt(doc.getText().lastIndexOf(word) + 1);
  const run = (command, ...args) => vscode.commands.executeCommand(command, uri, ...args);

  const hovers = await eventually("hover", async () => {
    const h = await run("vscode.executeHoverProvider", at("deploy"));
    return h.length && h;
  });
  assert.match(hovers[0].contents[0].value, /Puts a site on a host/);
  assert.ok(!hovers[0].contents[0].isTrusted);

  const defs = await run("vscode.executeDefinitionProvider", at("deploy"));
  assert.match((defs[0].uri || defs[0].targetUri).path, /lib\/site\.star$/);

  const legend = await run("vscode.provideDocumentSemanticTokensLegend");
  assert.ok(legend.tokenModifiers.includes("reads"));

  const edit = new vscode.WorkspaceEdit();
  edit.replace(uri, new vscode.Range(at("script").translate(0, -1), at("script").translate(0, 5)), "scrip");
  await vscode.workspace.applyEdit(edit);
  const wrong = await eventually("a diagnostic", () => vscode.languages.getDiagnostics(uri)[0]);
  assert.match(wrong.message, /scrip/);

  const items = await vscode.commands.executeCommand("vscode.executeCompletionItemProvider", uri, at("cmd.").translate(0, 3));
  assert.ok(items.items.some((i) => i.label === "query"), "no completion");

  await vscode.commands.executeCommand("sidera.restart");
  assert.ok((await run("vscode.executeHoverProvider", at("deploy"))).length, "nothing after a restart");
};
