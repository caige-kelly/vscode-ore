import { workspace, ExtensionContext, window, commands } from 'vscode';
import {
    LanguageClient,
    LanguageClientOptions,
    ServerOptions,
    TransportKind,
} from 'vscode-languageclient/node';

let client: LanguageClient | undefined;

async function startClient(): Promise<void> {
    const config = workspace.getConfiguration('ore');
    const lspPath = config.get<string>('lspPath')?.trim();

    if (!lspPath) {
        // No LSP wired up — the TextMate grammar still gives basic
        // syntax highlighting. Surface a one-time hint so the user
        // knows what to flip to enable language features.
        window.showInformationMessage(
            'Ore: set `ore.lspPath` in settings to enable diagnostics, go-to-def, and hover.'
        );
        return;
    }

    // The compiler exposes the LSP server behind `ore lsp`. We pass
    // the subcommand as an arg rather than baking it into the
    // command, so the user's `ore.lspPath` is the path to the
    // single `ore` binary they already build.
    const serverOptions: ServerOptions = {
        run: {
            command: lspPath,
            args: ['lsp'],
            transport: TransportKind.stdio,
        },
        debug: {
            command: lspPath,
            args: ['lsp'],
            transport: TransportKind.stdio,
        },
    };

    const clientOptions: LanguageClientOptions = {
        documentSelector: [{ scheme: 'file', language: 'ore' }],
        synchronize: {
            fileEvents: workspace.createFileSystemWatcher('**/*.ore'),
        },
        outputChannelName: 'Ore Language Server',
    };

    client = new LanguageClient(
        'ore',
        'Ore Language Server',
        serverOptions,
        clientOptions
    );

    try {
        await client.start();
    } catch (err) {
        window.showErrorMessage(
            `Ore: failed to start language server at ${lspPath}: ${err}`
        );
    }
}

export async function activate(context: ExtensionContext): Promise<void> {
    // Restart command — useful after `make all` in the compiler repo.
    // The LSP child process is bound to the binary as of spawn time;
    // rebuilding ./ore doesn't propagate until the client is restarted.
    context.subscriptions.push(
        commands.registerCommand('ore.restartServer', async () => {
            if (client) {
                await client.stop();
                client = undefined;
            }
            await startClient();
            window.showInformationMessage('Ore: language server restarted.');
        })
    );

    await startClient();
}

export function deactivate(): Thenable<void> | undefined {
    return client?.stop();
}
