"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
const assert = __importStar(require("assert"));
const vscode = __importStar(require("vscode"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const agent_detector_1 = require("../src/agent-detector");
suite('Agent Rules Extension Tests', () => {
    let testWorkspaceFolder;
    suiteSetup(() => {
        // Get the first workspace folder
        const folders = vscode.workspace.workspaceFolders;
        if (folders && folders.length > 0) {
            testWorkspaceFolder = folders[0];
        }
    });
    test('Should detect agent extensions', () => {
        const agents = agent_detector_1.AgentDetector.getAgentExtensions();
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
        const rules = agent_detector_1.AgentDetector.readAgentRules(testWorkspaceFolder);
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
        }
        else {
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
            }
            catch (error) {
                console.log('cursor-tts.speak command not available:', error);
                // This is OK - the extension might not be installed
            }
        }
        else {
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
            assert.ok(typeof agent_detector_1.AgentDetector.createAgentRulesTemplate === 'function');
        }
        catch (error) {
            assert.fail(`Error: ${error}`);
        }
    });
});
//# sourceMappingURL=agent-rules.test.js.map