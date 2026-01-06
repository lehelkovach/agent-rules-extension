# Agent Rules Extension

A VS Code/Cursor extension that manages `.agentrules` files and automatically injects them into coding agent extensions (Cursor, GitHub Copilot, OpenAI Codex, Google Gemini, etc.) when they activate.

## 🎯 What This Extension Does

This extension bridges the gap between workspace-specific agent rules and coding AI assistants. It:

1. **Detects** installed coding agent extensions (Cursor, Copilot, Codex, Gemini, etc.)
2. **Manages** `.agentrules` files in your workspace
3. **Automatically injects** rules into agents when they activate
4. **Injects rules into chat** when agent chat interfaces initialize
5. **Watches for changes** and re-injects rules when `.agentrules` files are modified

### Key Use Cases

- **Workspace-Specific Instructions**: Provide custom instructions to AI agents per project
- **TTS Integration**: Instruct agents to use cursor-tts extension for audio feedback
- **Consistent Behavior**: Ensure all AI agents in your workspace follow the same rules
- **Security**: Automatically adds `.agentrules` to `.gitignore` to prevent prompt injection

## ✨ Features

- 🔍 **Auto-Detection**: Automatically detects installed agent extensions
- 📝 **Rules Management**: Creates and manages `.agentrules` files in workspace
- 💉 **Auto-Injection**: Injects rules into agents when they activate
- 💬 **Chat Injection**: Injects rules as first message when agent chats initialize
- 🔒 **Security**: Auto-adds `.agentrules` to `.gitignore` to prevent prompt injection
- 🔄 **Persistence**: Rules persist across workspace loads and Cursor/VS Code restarts
- 🎤 **TTS Integration**: Template includes instructions for cursor-tts extension integration

## 📋 Current Project Status

### ✅ Completed

- [x] Extension structure and configuration (`package.json`, `tsconfig.json`)
- [x] Main extension entry point (`src/extension.ts`)
- [x] Agent detection system (`src/agent-detector.ts`)
- [x] Chat injection system (`src/chat-injector.ts`)
- [x] Debug configuration (F5 ready)
- [x] Build system and compilation
- [x] Test files and test configuration
- [x] Sample `.agentrules.test` file with cursor-tts integration
- [x] Documentation (README, TESTING.md, security docs)

### 🚧 Ready for Testing

The extension is **ready to test** via F5/debug mode:

1. Press **F5** to launch Extension Development Host
2. Extension activates automatically
3. Detects agent extensions
4. Reads and injects `.agentrules` files
5. Test case: Agent should use cursor-tts to say "agentrules loaded"

### 📝 Test Case

The project includes a test file `.agentrules.test` that instructs the agent to:
- Check if `cursor-tts-extension` is installed
- Execute `cursor-tts.speak('agentrules loaded')` when rules are loaded

See `TESTING.md` for detailed testing instructions.

## 🚀 Installation

### From Source

```bash
git clone https://github.com/lehelkovach/agent-rules-extension.git
cd agent-rules-extension
npm install
npm run compile
```

### Install in Cursor/VS Code (Development)

1. Open the project in Cursor/VS Code
2. Press **F5** to launch Extension Development Host
3. The extension will be active in the new window

### Install as VSIX Package (Future)

1. Build the package: `npm run compile && vsce package`
2. Open Command Palette: `Ctrl+Shift+P`
3. Run: `Extensions: Install from VSIX...`
4. Select the `.vsix` file

## 📖 Usage

### Create .agentrules File

1. Open Command Palette: `Ctrl+Shift+P`
2. Run: `Agent Rules: Create .agentrules File`
3. Customize the template with your rules

The template includes:
- Instructions for cursor-tts integration
- Example code for TTS commands
- General agent guidelines

### Automatic Injection

The extension automatically:
- Detects agent extensions on startup
- Reads `.agentrules` from workspace root
- Injects rules when agents activate
- Re-injects when workspace changes
- Watches for `.agentrules` file modifications

### Manual Injection

1. Open Command Palette: `Ctrl+Shift+P`
2. Run: `Agent Rules: Inject Rules into Agents`

## ⚙️ Configuration

```json
{
  "agent-rules.autoInject": true,
  "agent-rules.autoInjectChat": true,
  "agent-rules.detectedAgents": ["cursor", "copilot", "codex", "gemini"]
}
```

### Settings

- **`agent-rules.autoInject`** (default: `true`): Automatically inject rules into agents when they activate
- **`agent-rules.autoInjectChat`** (default: `true`): Automatically inject rules into agent chat when chat initializes
- **`agent-rules.detectedAgents`**: List of agent names to detect (auto-detected by default)

## 🔒 Security

⚠️ **Important**: `.agentrules` files are automatically added to `.gitignore` to prevent prompt injection attacks.

The extension prompts you to add `.agentrules` to `.gitignore` when creating a new rules file. This prevents accidentally committing sensitive agent instructions that could be used for prompt injection.

## 🤝 Supported Agents

- **Cursor** (via `.cursorrules` and direct injection)
- **GitHub Copilot**
- **OpenAI Codex**
- **Google Gemini**
- **Other AI coding agents** (detected by name patterns)

## 🧪 Testing

See `TESTING.md` for detailed testing instructions.

### Quick Test

1. Press **F5** to launch Extension Development Host
2. Open a workspace folder
3. Create or use `.agentrules.test` file
4. Watch Output panel for extension logs
5. Verify agent follows instructions (e.g., uses cursor-tts)

## 📁 Project Structure

```
agent-rules-extension/
├── src/
│   ├── extension.ts          # Main entry point
│   ├── agent-detector.ts     # Agent detection and injection
│   └── chat-injector.ts      # Chat injection logic
├── test/
│   ├── agent-rules.test.ts   # Unit tests
│   └── suite/
│       └── index.ts          # Test runner
├── .vscode/
│   ├── launch.json           # Debug configuration
│   └── tasks.json            # Build tasks
├── .agentrules.test          # Test rules file
├── package.json              # Extension manifest
├── tsconfig.json             # TypeScript config
└── README.md                 # This file
```

## 🔧 Development

### Build

```bash
npm install
npm run compile
```

### Watch Mode

```bash
npm run watch
```

### Run Tests

```bash
npm test
```

### Debug

1. Press **F5** or go to Run > Start Debugging
2. Select "Run Extension" configuration
3. Extension Development Host window opens

## 📚 Documentation

- `TESTING.md` - Testing guide and test case details
- `AGENT_RULES_SECURITY.md` - Security considerations
- `AGENT_RULES_PERSISTENCE.md` - How rules persist
- `CHAT_INJECTION.md` - Chat injection details

## 🐛 Known Issues / Limitations

- Agent injection methods vary by extension - some agents may not support direct injection
- Chat injection requires agent-specific command support
- Some agents may need manual configuration to read `.agentrules` files

## 🗺️ Roadmap

- [ ] Publish to VS Code Marketplace
- [ ] Add support for more agent-specific injection methods
- [ ] Improve chat injection reliability
- [ ] Add rules file validation
- [ ] Add rules file templates for common use cases
- [ ] Add extension settings UI

## 📄 License

MIT

## 🔗 Repository

https://github.com/lehelkovach/agent-rules-extension

## 👤 Author

Created to bridge workspace-specific agent rules with coding AI assistants.

---

**Status**: ✅ Ready for testing via F5/debug mode
