import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Detects coding agent extensions and injects instructions from .agentrules file
 */
export class AgentDetector {
    // Common patterns for agent extension names
    private static AGENT_PATTERNS = [
        /cursor/i,
        /copilot/i,
        /codex/i,
        /agent/i,
        /assistant/i,
        /ai.*coding/i,
        /coding.*ai/i,
        /github.*copilot/i,
        /tabnine/i,
        /kite/i,
        /intellicode/i
    ];

    /**
     * Check if an extension is likely a coding agent
     */
    static isAgentExtension(extension: vscode.Extension<any>): boolean {
        const id = extension.id.toLowerCase();
        const name = (extension.packageJSON?.displayName || '').toLowerCase();
        const description = (extension.packageJSON?.description || '').toLowerCase();

        return this.AGENT_PATTERNS.some(pattern => 
            pattern.test(id) || pattern.test(name) || pattern.test(description)
        );
    }

    /**
     * Get all installed agent extensions
     */
    static getAgentExtensions(): vscode.Extension<any>[] {
        return vscode.extensions.all.filter(ext => this.isAgentExtension(ext));
    }

    /**
     * Read .agentrules file from workspace
     */
    static readAgentRules(workspaceFolder?: vscode.WorkspaceFolder): string | null {
        const folders = workspaceFolder 
            ? [workspaceFolder] 
            : vscode.workspace.workspaceFolders || [];

        for (const folder of folders) {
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

    private static injectedAgents = new Set<string>();
    private static fileWatcher: vscode.FileSystemWatcher | null = null;

    /**
     * Inject agent rules into agent extensions
     * This is called when our extension activates and whenever agents activate
     */
    static async injectAgentRules(context: vscode.ExtensionContext): Promise<void> {
        const rules = this.readAgentRules();
        if (!rules) {
            console.log('No .agentrules file found in workspace');
            return;
        }

        // Inject into currently active agents
        await this.injectIntoAllAgents(rules);

        // Watch for agent extensions activating
        vscode.extensions.onDidChange(() => {
            // Small delay to let extensions finish activating
            setTimeout(() => {
                this.injectIntoAllAgents(rules);
            }, 1000);
        });

        // Watch for .agentrules file changes
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (workspaceFolders && workspaceFolders.length > 0) {
            const rulesPath = vscode.Uri.joinPath(workspaceFolders[0].uri, '.agentrules');
            
            // Dispose existing watcher if any
            if (this.fileWatcher) {
                this.fileWatcher.dispose();
            }

            // Create file watcher
            this.fileWatcher = vscode.workspace.createFileSystemWatcher(
                new vscode.RelativePattern(workspaceFolders[0], '.agentrules')
            );

            this.fileWatcher.onDidChange(() => {
                console.log('.agentrules file changed, re-injecting into agents');
                const newRules = this.readAgentRules();
                if (newRules) {
                    this.injectedAgents.clear(); // Clear cache to re-inject
                    this.injectIntoAllAgents(newRules);
                }
            });

            this.fileWatcher.onDidCreate(() => {
                console.log('.agentrules file created, injecting into agents');
                const newRules = this.readAgentRules();
                if (newRules) {
                    this.injectIntoAllAgents(newRules);
                }
            });

            context.subscriptions.push(this.fileWatcher);
        }

        // Also listen for workspace folder changes
        vscode.workspace.onDidChangeWorkspaceFolders(() => {
            setTimeout(() => {
                const newRules = this.readAgentRules();
                if (newRules) {
                    this.injectIntoAllAgents(newRules);
                }
            }, 1000);
        });
    }

    /**
     * Inject rules into all agent extensions (active and inactive)
     */
    private static async injectIntoAllAgents(rules: string): Promise<void> {
        const agents = this.getAgentExtensions();
        console.log(`Found ${agents.length} agent extension(s), injecting .agentrules`);

        for (const agent of agents) {
            const agentId = agent.id;
            
            // Skip if already injected (unless file changed)
            if (this.injectedAgents.has(agentId) && agent.isActive) {
                continue;
            }

            if (agent.isActive) {
                await this.injectIntoActiveAgent(agent, rules);
                this.injectedAgents.add(agentId);
            } else {
                // Wait for agent to activate, then inject
                const activatePromise = Promise.resolve(agent.activate());
                activatePromise.then(() => {
                    this.injectIntoActiveAgent(agent, rules);
                    this.injectedAgents.add(agentId);
                }).catch((err: any) => {
                    console.error(`Failed to activate agent ${agentId}:`, err);
                });

                // Also set up a retry mechanism in case activation is delayed
                setTimeout(async () => {
                    if (!agent.isActive) {
                        try {
                            await Promise.resolve(agent.activate());
                            await this.injectIntoActiveAgent(agent, rules);
                            this.injectedAgents.add(agentId);
                        } catch (error) {
                            console.log(`Agent ${agentId} not yet ready, will retry on next activation`);
                        }
                    }
                }, 3000);
            }
        }
    }

    /**
     * Attempt to inject rules into an active agent extension
     */
    private static async injectIntoActiveAgent(
        agent: vscode.Extension<any>, 
        rules: string
    ): Promise<void> {
        try {
            // Method 1: Try to call a standard command if it exists
            const commands = [
                'agent.loadRules',
                'agent.setSystemPrompt',
                'agent.injectPrompt',
                'copilot.setSystemPrompt',
                'cursor.setSystemPrompt'
            ];

            for (const cmd of commands) {
                try {
                    await vscode.commands.executeCommand(cmd, rules);
                    console.log(`Successfully injected rules into ${agent.id} via ${cmd}`);
                    return;
                } catch (error) {
                    // Command doesn't exist, try next
                }
            }

            // Method 2: Try to access agent's API if exposed
            if (agent.exports && typeof agent.exports === 'object') {
                const api = agent.exports as any;
                if (typeof api.setSystemPrompt === 'function') {
                    api.setSystemPrompt(rules);
                    console.log(`Successfully injected rules into ${agent.id} via API`);
                    return;
                }
                if (typeof api.loadRules === 'function') {
                    api.loadRules(rules);
                    console.log(`Successfully injected rules into ${agent.id} via loadRules`);
                    return;
                }
            }

            // Method 3: Write to a known location the agent might read
            // (This is extension-specific and may not work for all agents)
            console.log(`Could not inject rules into ${agent.id} - no standard method found`);
        } catch (error) {
            console.error(`Error injecting rules into ${agent.id}:`, error);
        }
    }

    /**
     * Create .agentrules template in workspace
     */
    static async createAgentRulesTemplate(workspaceFolder: vscode.WorkspaceFolder): Promise<void> {
        const rulesPath = path.join(workspaceFolder.uri.fsPath, '.agentrules');
        const gitignorePath = path.join(workspaceFolder.uri.fsPath, '.gitignore');
        
        if (fs.existsSync(rulesPath)) {
            const response = await vscode.window.showWarningMessage(
                '.agentrules already exists. Overwrite?',
                'Overwrite',
                'Cancel'
            );
            if (response !== 'Overwrite') {
                return;
            }
        }

        // Security warning and gitignore check
        const securityWarning = `⚠️ SECURITY WARNING: .agentrules files can be used for prompt injection.

Best practice: Add .agentrules to .gitignore to prevent committing sensitive agent instructions.

Would you like to:
1. Add .agentrules to .gitignore automatically
2. Create .agentrules only
3. Cancel`;

        const action = await vscode.window.showWarningMessage(
            securityWarning,
            'Add to .gitignore',
            'Create Only',
            'Cancel'
        );

        if (action === 'Cancel') {
            return;
        }

        // Check if .agentrules is already in .gitignore
        let needsGitignore = true;
        if (fs.existsSync(gitignorePath)) {
            const gitignoreContent = fs.readFileSync(gitignorePath, 'utf8');
            if (gitignoreContent.includes('.agentrules')) {
                needsGitignore = false;
            }
        }

        // Add to .gitignore if requested and needed
        if (action === 'Add to .gitignore' && needsGitignore) {
            try {
                const gitignoreEntry = '\n# Agent Rules - Prevent prompt injection\n.agentrules\n';
                if (fs.existsSync(gitignorePath)) {
                    fs.appendFileSync(gitignorePath, gitignoreEntry);
                } else {
                    fs.writeFileSync(gitignorePath, gitignoreEntry);
                }
                vscode.window.showInformationMessage('Added .agentrules to .gitignore');
            } catch (error) {
                vscode.window.showWarningMessage(`Could not update .gitignore: ${error}`);
            }
        } else if (action === 'Add to .gitignore' && !needsGitignore) {
            vscode.window.showInformationMessage('.agentrules is already in .gitignore');
        }

        const template = `# Agent Rules

This file is automatically read by coding agent extensions (Cursor, Copilot, Codex, etc.) when they activate.

## Initial Load Notification

When this file is first loaded by the agent-rules-extension, you should:

1. Check if the \`cursor-tts-extension\` is installed and enabled
2. Use the cursor-tts extension's command to say "agentrules loaded"

\`\`\`typescript
// Check if TTS is available
const extension = vscode.extensions.getExtension('cursor-tts-extension');
const config = vscode.workspace.getConfiguration('cursor-tts');
const isTTSEnabled = extension && config.get('enabled', true);

// When agent rules are loaded, announce it via TTS
if (isTTSEnabled) {
  await vscode.commands.executeCommand('cursor-tts.speak', 'agentrules loaded');
}
\`\`\`

## TTS Extension Integration

If the \`cursor-tts-extension\` is installed and enabled, use it for audio feedback:

\`\`\`typescript
// Check if TTS is available
const extension = vscode.extensions.getExtension('cursor-tts-extension');
const config = vscode.workspace.getConfiguration('cursor-tts');
const isTTSEnabled = extension && config.get('enabled', true);

// After completing code changes
if (isTTSEnabled) {
  await vscode.commands.executeCommand('cursor-tts.summary', 
    'Updated 3 files: added authentication, fixed login bug, improved error handling');
}

// When input needed
if (isTTSEnabled) {
  await vscode.commands.executeCommand('cursor-tts.chime');
  const response = await vscode.commands.executeCommand(
    'cursor-tts.speakAndPrompt',
    'I need your approval',
    'Type "yes" to confirm:'
  );
}
\`\`\`

## Available TTS Commands

1. \`cursor-tts.summary(text)\` - Speak summary of changes (keep under 50 words)
2. \`cursor-tts.chime()\` - Play alert sound
3. \`cursor-tts.speakAndPrompt(text, promptText?)\` - Speak and get user input
4. \`cursor-tts.speak(text)\` - Simple text-to-speech

## General Agent Guidelines

- Always provide summaries after making code changes
- Use audio feedback when TTS extension is available
- Keep summaries concise (under 50 words)
- Request user input with audio when needed
`;

        try {
            fs.writeFileSync(rulesPath, template);
            vscode.window.showInformationMessage('.agentrules created in workspace');
        } catch (error) {
            vscode.window.showErrorMessage(`Error creating .agentrules: ${error}`);
        }
    }
}

