import * as vscode from 'vscode';
import { exec } from 'child_process';

export function createWebview(context: vscode.ExtensionContext) {
    const panel = vscode.window.createWebviewPanel(
        'gemini-agent',
        'Gemini Agent',
        vscode.ViewColumn.One,
        {
            enableScripts: true
        }
    );

    panel.webview.html = getWebviewContent();

    panel.webview.onDidReceiveMessage(
        message => {
            switch (message.type) {
                case 'message':
                    exec(`gemini ${message.text}`, (error, stdout, stderr) => {
                        if (error) {
                            panel.webview.postMessage({ type: 'message', text: stderr });
                            return;
                        }
                        panel.webview.postMessage({ type: 'message', text: stdout });
                    });
                    return;
            }
        },
        undefined,
        context.subscriptions
    );
}

function getWebviewContent() {
    const nonce = getNonce();
    return `<!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Gemini Agent</title>
        <style>
            body {
                font-family: sans-serif;
            }
            .chat-container {
                display: flex;
                flex-direction: column;
                height: 100vh;
            }
            .chat-messages {
                flex-grow: 1;
                overflow-y: auto;
                padding: 1rem;
            }
            .chat-input {
                display: flex;
                padding: 1rem;
            }
            .chat-input input {
                flex-grow: 1;
                border: 1px solid #ccc;
                padding: 0.5rem;
            }
            .chat-input button {
                border: none;
                background-color: #007bff;
                color: white;
                padding: 0.5rem 1rem;
                cursor: pointer;
            }
        </style>
    </head>
    <body>
        <div class="chat-container">
            <div class="chat-messages"></div>
            <div class="chat-input">
                <input type="text" placeholder="Type your message...">
                <button>Send</button>
            </div>
        </div>
        <script nonce="${nonce}">
            const vscode = acquireVsCodeApi();
            const input = document.querySelector('.chat-input input');
            const button = document.querySelector('.chat-input button');
            const messages = document.querySelector('.chat-messages');

            button.addEventListener('click', () => {
                const text = input.value;
                input.value = '';
                vscode.postMessage({ type: 'message', text });
            });

            window.addEventListener('message', event => {
                const message = event.data;
                const p = document.createElement('p');
                p.textContent = message.text;
                messages.appendChild(p);
            });
        </script>
    </body>
    </html>`;
}

function getNonce() {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}