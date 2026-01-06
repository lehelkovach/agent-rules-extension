import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Injects .agentrules into agent chat when chat initializes
 */
export class ChatInjector {
    private static injectedChats = new Set<string>();
    private static agentPatterns = [
        { id: /cursor/i, name: 'Cursor', chatCommands: ['cursor.chat.new', 'cursor.chat.open'] },
        { id: /github\.copilot/i, name: 'GitHub Copilot', chatCommands: ['github.copilot.chat.new', 'github.copilot.chat'] },
        { id: /copilot/i, name: 'Copilot', chatCommands: ['copilot.chat.new', 'copilot.chat.open'] },
        { id: /codex/i, name: 'Codex', chatCommands: ['codex.chat.new', 'codex.chat'] },
        { id: /gemini/i, name: 'Gemini', chatCommands: ['gemini.chat.new', 'gemini.chat'] },
        { id: /openai/i, name: 'OpenAI', chatCommands: ['openai.chat.new', 'openai.chat'] },
    ];

    /**
     * Initialize chat injection for all detected agents
     */
    static initialize(context: vscode.ExtensionContext): void {
        const enabled = vscode.workspace.getConfiguration('agent-rules').get<boolean>('autoInjectChat', true);
        if (!enabled) {
            return;
        }

        // Read .agentrules file
        const rules = this.readAgentRules();
        if (!rules) {
            console.log('No .agentrules file found, chat injection disabled');
            return;
        }

        console.log('Chat injector initialized, watching for agent chat initialization...');

        // Method 1: Hook into chat creation commands
        this.hookIntoChatCommands(context, rules);

        // Method 2: Watch for chat panel creation
        this.watchForChatPanels(context, rules);

        // Method 3: Listen for extension activation (agents)
        this.watchForAgentActivation(context, rules);

        // Method 4: Try to inject into existing chats
        setTimeout(() => {
            this.injectIntoExistingChats(rules);
        }, 3000);
    }

    /**
     * Read .agentrules file from workspace
     */
    private static readAgentRules(): string | null {
        const workspaceFolders = vscode.workspace.workspaceFolders || [];
        for (const folder of workspaceFolders) {
            const rulesPath = path.join(folder.uri.fsPath, '.agentrules');
            if (fs.existsSync(rulesPath)) {
                try {
                    return fs.readFileSync(rulesPath, 'utf8');
                } catch (error) {
                    console.error('Error reading .agentrules:', error);
                }
            }
        }
        return null;
    }

    /**
     * Hook into chat creation commands
     */
    private static hookIntoChatCommands(context: vscode.ExtensionContext, rules: string): void {
        // Register our own commands that wrap agent chat commands
        for (const agent of this.agentPatterns) {
            for (const cmd of agent.chatCommands) {
                // Try to register wrapper commands
                try {
                    const wrappedCommand = vscode.commands.registerCommand(
                        `cursor-tts.inject-${cmd.replace(/\./g, '-')}`,
                        async () => {
                            // First inject rules, then open chat
                            await this.injectRulesIntoChat(agent.name, rules);
                            // Then execute original command if it exists
                            try {
                                await vscode.commands.executeCommand(cmd);
                            } catch (error) {
                                // Command doesn't exist, that's ok
                            }
                        }
                    );
                    context.subscriptions.push(wrappedCommand);
                } catch (error) {
                    // Command registration failed, continue
                }
            }
        }
    }

    /**
     * Watch for chat panel creation
     */
    private static watchForChatPanels(context: vscode.ExtensionContext, rules: string): void {
        // Monitor webview creation (many agents use webviews for chat)
        const originalCreateWebviewPanel = vscode.window.createWebviewPanel;
        
        // Note: We can't override this directly, but we can watch for it
        // This is a limitation - we'll use other methods
    }

    /**
     * Watch for agent extension activation
     */
    private static watchForAgentActivation(context: vscode.ExtensionContext, rules: string): void {
        vscode.extensions.onDidChange(() => {
            setTimeout(() => {
                this.injectIntoExistingChats(rules);
            }, 2000);
        });
    }

    /**
     * Inject rules into existing chats
     */
    private static async injectIntoExistingChats(rules: string): Promise<void> {
        const agents = this.getDetectedAgents();
        
        for (const agent of agents) {
            if (agent.isActive) {
                await this.tryInjectIntoAgentChat(agent, rules);
            }
        }
    }

    /**
     * Get detected agent extensions
     */
    private static getDetectedAgents(): vscode.Extension<any>[] {
        return vscode.extensions.all.filter(ext => {
            const id = ext.id.toLowerCase();
            return this.agentPatterns.some(pattern => pattern.id.test(id));
        });
    }

    /**
     * Try to inject rules into agent chat
     */
    private static async tryInjectIntoAgentChat(
        agent: vscode.Extension<any>,
        rules: string
    ): Promise<void> {
        const agentId = agent.id;
        const chatId = `${agentId}-chat`;

        // Skip if already injected
        if (this.injectedChats.has(chatId)) {
            return;
        }

        console.log(`Attempting to inject rules into ${agentId} chat...`);

        // Method 1: Try agent-specific chat commands
        const injectionMethods = [
            // Cursor
            () => vscode.commands.executeCommand('cursor.chat.sendMessage', rules),
            () => vscode.commands.executeCommand('cursor.chat.setSystemPrompt', rules),
            
            // Copilot
            () => vscode.commands.executeCommand('github.copilot.chat.sendMessage', rules),
            () => vscode.commands.executeCommand('github.copilot.setSystemPrompt', rules),
            
            // Generic
            () => vscode.commands.executeCommand('agent.chat.sendMessage', rules),
            () => vscode.commands.executeCommand('agent.chat.setSystemPrompt', rules),
            () => vscode.commands.executeCommand('chat.sendMessage', rules),
        ];

        for (const method of injectionMethods) {
            try {
                await method();
                console.log(`Successfully injected rules into ${agentId} chat`);
                this.injectedChats.add(chatId);
                return;
            } catch (error) {
                // Try next method
            }
        }

        // Method 2: Try agent API
        if (agent.exports && typeof agent.exports === 'object') {
            const api = agent.exports as any;
            
            // Try various API methods
            const apiMethods = [
                () => api.sendMessage?.(rules),
                () => api.setSystemPrompt?.(rules),
                () => api.injectPrompt?.(rules),
                () => api.chat?.sendMessage?.(rules),
            ];

            for (const method of apiMethods) {
                try {
                    if (method()) {
                        console.log(`Successfully injected via API into ${agentId}`);
                        this.injectedChats.add(chatId);
                        return;
                    }
                } catch (error) {
                    // Continue
                }
            }
        }

        // Method 3: For Cursor specifically, use .cursorrules (it reads automatically)
        if (/cursor/i.test(agentId)) {
            // Cursor reads .cursorrules automatically, so we just need to ensure it exists
            const workspaceFolders = vscode.workspace.workspaceFolders;
            if (workspaceFolders && workspaceFolders.length > 0) {
                const cursorRulesPath = path.join(workspaceFolders[0].uri.fsPath, '.cursorrules');
                if (fs.existsSync(cursorRulesPath)) {
                    console.log(`Cursor will read .cursorrules automatically`);
                    this.injectedChats.add(chatId);
                    return;
                }
            }
        }

        console.log(`Could not inject into ${agentId} - no supported method found`);
    }

    /**
     * Inject rules into a specific agent chat
     */
    private static async injectRulesIntoChat(agentName: string, rules: string): Promise<void> {
        console.log(`Injecting rules into ${agentName} chat...`);
        
        // Try to find the agent extension
        const agents = this.getDetectedAgents();
        const agent = agents.find(a => 
            this.agentPatterns.some(p => p.id.test(a.id) && p.name === agentName)
        );

        if (agent) {
            await this.tryInjectIntoAgentChat(agent, rules);
        }
    }

    /**
     * Clear injected chats cache (for re-injection)
     */
    static clearCache(): void {
        this.injectedChats.clear();
    }
}

