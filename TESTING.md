# Testing the Agent Rules Extension

## Project Status: ✅ Ready for F5/Debug

The extension is now fully set up and ready to test.

## Quick Start

1. **Press F5** or go to Run > Start Debugging
2. A new Extension Development Host window will open
3. The extension will activate automatically when the window loads

## Test Case: Agent Rules Load Notification

### Test File
- **`.agentrules.test`** - Contains instructions for the agent to use cursor-tts to say "agentrules loaded"

### Expected Behavior

When the extension activates:

1. The extension reads `.agentrules.test` (or `.agentrules` if it exists)
2. The extension injects the rules into detected coding agents (Cursor, Copilot, etc.)
3. The agent should follow the instructions in the rules file
4. If `cursor-tts-extension` is installed and enabled, the agent should execute:
   ```typescript
   await vscode.commands.executeCommand('cursor-tts.speak', 'agentrules loaded');
   ```
5. You should hear "agentrules loaded" spoken via TTS

### Manual Test Steps

1. **Ensure cursor-tts-extension is installed** (if you want to test TTS functionality)
2. **Open the Extension Development Host** (launched via F5)
3. **Open a workspace folder** in the Extension Development Host
4. **Create or use `.agentrules.test` file** in the workspace root
5. **Watch the Output panel** for extension logs
6. **Check if the agent follows the instructions** to use cursor-tts

### Test Commands

The extension provides these commands (accessible via Command Palette `Ctrl+Shift+P`):

- **Agent Rules: Create .agentrules File** - Creates a template `.agentrules` file
- **Agent Rules: Inject Rules into Agents** - Manually triggers rule injection

### Debug Configuration

Two debug configurations are available:

1. **Run Extension** - Launches the extension in a new window
2. **Extension Tests** - Runs the test suite

### Test Files

- `test/agent-rules.test.ts` - Unit tests for the extension
- `.agentrules.test` - Sample rules file with test instructions

### Verification Checklist

- ✅ `package.json` - Extension manifest created
- ✅ `tsconfig.json` - TypeScript configuration ready
- ✅ `src/extension.ts` - Main entry point created
- ✅ `.vscode/launch.json` - Debug configuration ready
- ✅ `.vscode/tasks.json` - Build tasks configured
- ✅ Dependencies installed (`npm install` completed)
- ✅ Project compiled successfully (`npm run compile` completed)
- ✅ Test files created
- ✅ Sample `.agentrules.test` file with cursor-tts instructions

## Next Steps

1. Press **F5** to start debugging
2. In the Extension Development Host window, open a workspace
3. Create a `.agentrules` file (or use `.agentrules.test`)
4. Watch for the extension to inject rules into agents
5. Verify the agent follows the instructions to use cursor-tts

## Troubleshooting

- **Extension doesn't activate**: Check the Output panel for errors
- **Rules not injected**: Verify `.agentrules` file exists in workspace root
- **TTS not working**: Ensure `cursor-tts-extension` is installed and enabled
- **Build errors**: Run `npm run compile` to see detailed errors

