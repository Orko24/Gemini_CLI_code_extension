import * as vscode from 'vscode';
import { createWebview } from './webview';

export function activate(context: vscode.ExtensionContext) {

    console.log('Congratulations, your extension "gemini-agent" is now active!');

    let disposable = vscode.commands.registerCommand('gemini-agent.open', () => {
        createWebview(context);
    });

    context.subscriptions.push(disposable);
}

export function deactivate() {}