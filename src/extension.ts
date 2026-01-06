import * as vscode from 'vscode';
import { AgentDetector } from './agent-detector';
import { ChatInjector } from './chat-injector';

/**
 * Extension activation
 */
export function activate(context: vscode.ExtensionContext) {
    console.log('Agent Rules Extension is now active!');

    // Register command: Create .agentrules file
    const createAgentRulesCommand = vscode.commands.registerCommand(
        'agent-rules.createAgentRules',
        async () => {
            const workspaceFolders = vscode.workspace.workspaceFolders;
            if (!workspaceFolders || workspaceFolders.length === 0) {
                vscode.window.showErrorMessage('No workspace folder found. Please open a folder first.');
                return;
            }

            // Use first workspace folder
            await AgentDetector.createAgentRulesTemplate(workspaceFolders[0]);
        }
    );

    // Register command: Inject rules manually
    const injectRulesCommand = vscode.commands.registerCommand(
        'agent-rules.injectRules',
        async () => {
            await AgentDetector.injectAgentRules(context);
            vscode.window.showInformationMessage('Rules injection triggered');
        }
    );

    context.subscriptions.push(createAgentRulesCommand);
    context.subscriptions.push(injectRulesCommand);

    // Auto-inject rules if enabled
    const config = vscode.workspace.getConfiguration('agent-rules');
    const autoInject = config.get<boolean>('autoInject', true);
    const autoInjectChat = config.get<boolean>('autoInjectChat', true);

    if (autoInject) {
        // Delay injection to let other extensions activate first
        setTimeout(() => {
            AgentDetector.injectAgentRules(context).catch(err => {
                console.error('Error injecting agent rules:', err);
            });
        }, 2000);
    }

    if (autoInjectChat) {
        ChatInjector.initialize(context);
    }

    // Watch for configuration changes
    vscode.workspace.onDidChangeConfiguration((e) => {
        if (e.affectsConfiguration('agent-rules.autoInject')) {
            const newAutoInject = config.get<boolean>('autoInject', true);
            if (newAutoInject) {
                AgentDetector.injectAgentRules(context).catch(err => {
                    console.error('Error injecting agent rules:', err);
                });
            }
        }
        if (e.affectsConfiguration('agent-rules.autoInjectChat')) {
            const newAutoInjectChat = config.get<boolean>('autoInjectChat', true);
            if (newAutoInjectChat) {
                ChatInjector.initialize(context);
            } else {
                ChatInjector.clearCache();
            }
        }
    });
}

/**
 * Extension deactivation
 */
export function deactivate() {
    console.log('Agent Rules Extension is now deactivated');
}

