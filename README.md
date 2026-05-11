# vscode-ore

VS Code extension for the [Ore](../ore_temp) language.

## What's in here today

- **Syntax highlighting** via a TextMate grammar (`syntaxes/ore.tmLanguage.json`). Covers keywords, primitive types, builtins (`@sizeOf`, etc.), comments, string/number literals, operators, and a heuristic split between PascalCase types and lowercase values.
- **Language server client** that spawns `ore lsp` over stdio. Today the server delivers `publishDiagnostics`; subsequent server-side steps add go-to-def, hover, folding, and semantic tokens.

## Setup (dev loop)

```sh
npm install
npm run compile
```

Then open this folder in VS Code and hit **F5**. That launches an Extension Development Host window with the extension active. Open any `*.ore` file to see highlighting.

## LSP wiring

The extension invokes `<ore.lspPath> lsp` to start the language server. Until you set the setting, only syntax highlighting works — no diagnostics, no go-to-def.

Set in your user or workspace settings:

```json
{
  "ore.lspPath": "/absolute/path/to/ore"
}
```

Build the binary in `ore_temp`:

```sh
cd ../ore_temp
make all      # produces ./ore
```

Then point `ore.lspPath` at `<…>/ore_temp/ore`. Reload the Extension Development Host (Cmd+R on macOS) and diagnostics should start flowing on save / on change.

To trace LSP messages while debugging, set `ore.trace.server` to `messages` or `verbose` — output appears in the **Output** panel under **Ore Language Server**.

## File layout

```
package.json                 Extension manifest
language-configuration.json  Comment/bracket/indent rules
syntaxes/ore.tmLanguage.json TextMate grammar
src/extension.ts             Activation: spawn `ore lsp`, wire LanguageClient
tsconfig.json                TypeScript config
.vscode/launch.json          F5 dev-loop config
.vscode/tasks.json           npm: compile preLaunchTask
```

## Notes on highlighting fidelity

The TextMate grammar is intentionally minimal — it tokenizes but doesn't understand Ore's semantics. The LSP layer (semantic tokens, coming in a later step) refines on top to handle cases TM can't:

- Distinguishing a type alias (`Foo :: Bar`) from a value binding where `Bar` is a value
- Marking unused identifiers as faded
- Tagging `comptime t: type` parameters as types, not generic identifiers
- Colorizing fields differently from local variables

Until semantic tokens land, the grammar uses a PascalCase-vs-lowercase heuristic that mirrors Ore's style convention.
