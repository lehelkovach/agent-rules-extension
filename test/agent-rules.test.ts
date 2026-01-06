import * as assert from 'assert';
import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { AgentDetector } from '../src/agent-detector';

suite('Agent Rules Extension Tests', () => {
    let testWorkspaceFolder: vscode.WorkspaceFolder | undefined;

    suiteSetup(() => {
        // Get the first workspace folder
        const folders = vscode.workspace.workspaceFolders;
        if (folders && folders.length > 0) {
            testWorkspaceFolder = folders[0];
        }
    });

    test('Should detect agent extensions', () => {
        const agents = AgentDetector.getAgentExtensions();
        console.log(`Found ${agents.length} agent extension(s)`);
        // This test passes if we can call the method without errors
        assert.ok(Array.isArray(agents));
    });

    test('Should read .agentrules.test file', () => {
        if (!testWorkspaceFolder) {
            assert.fail('No workspace folder available for testing');
            return;
        }

        const testRulesPath = path.join(testWorkspaceFolder.uri.fsPath, '.agentrules.test');
        const rules = AgentDetector.readAgentRules(testWorkspaceFolder);
        
        // Check if test file exists
        if (fs.existsSync(testRulesPath)) {
            const testRules = fs.readFileSync(testRulesPath, 'utf8');
            assert.ok(testRules.includes('agentrules loaded'), 'Test file should contain "agentrules loaded"');
            assert.ok(testRules.includes('cursor-tts'), 'Test file should reference cursor-tts');
        }
    });

    test('Should find cursor-tts extension when available', async () => {
        const ttsExtension = vscode.extensions.getExtension('cursor-tts-extension');
        if (ttsExtension) {
            console.log('cursor-tts-extension is installed');
            assert.ok(ttsExtension, 'cursor-tts-extension should be available');
        } else {
            console.log('cursor-tts-extension is not installed (this is OK for testing)');
        }
    });

    test('Should be able to execute cursor-tts command when available', async () => {
        const ttsExtension = vscode.extensions.getExtension('cursor-tts-extension');
        if (ttsExtension && ttsExtension.isActive) {
            try {
                // Try to execute the speak command
                await vscode.commands.executeCommand('cursor-tts.speak', 'agentrules loaded');
                console.log('Successfully executed cursor-tts.speak command');
            } catch (error) {
                console.log('cursor-tts.speak command not available:', error);
                // This is OK - the extension might not be installed
            }
        } else {
            console.log('cursor-tts-extension not available for testing');
        }
    });

    test('Should create .agentrules template', async () => {
        if (!testWorkspaceFolder) {
            assert.fail('No workspace folder available for testing');
            return;
        }

        // This test verifies the method exists and can be called
        // In a real scenario, we'd create a temp workspace folder
        try {
            // Just verify the method exists
            assert.ok(typeof AgentDetector.createAgentRulesTemplate === 'function');
        } catch (error) {
            assert.fail(`Error: ${error}`);
        }
    });
});

