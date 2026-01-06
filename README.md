# Agent Rules Extension

A VS Code/Cursor extension that manages `.agentrules` files and automatically injects them into coding agent extensions (Cursor, GitHub Copilot, OpenAI Codex, Google Gemini, etc.) when they activate.

## Features

- 🔍 **Auto-Detection**: Automatically detects installed agent extensions
- 📝 **Rules Management**: Creates and manages `.agentrules` files in workspace
- 💉 **Auto-Injection**: Injects rules into agents when they activate
- 💬 **Chat Injection**: Injects rules as first message when agent chats initialize
- 🔒 **Security**: Auto-adds `.agentrules` to `.gitignore` to prevent prompt injection
- 🔄 **Persistence**: Rules persist across workspace loads and Cursor/VS Code restarts

## Supported Agents

- **Cursor** (via `.cursorrules`)
- **GitHub Copilot**
- **OpenAI Codex**
- **Google Gemini**
- **Other AI coding agents** (detected by name patterns)

## Installation

### From Source

```bash
git clone https://github.com/yourusername/agent-rules-extension.git
cd agent-rules-extension
npm install
npm run compile
```

### Install in Cursor/VS Code

1. Open Command Palette: `Ctrl+Shift+P`
2. Run: `Extensions: Install from VSIX...`
3. Select the `.vsix` file

## Usage

### Create .agentrules File

1. Open Command Palette: `Ctrl+Shift+P`
2. Run: `Agent Rules: Create .agentrules File`
3. Customize the template with your rules

### Automatic Injection

The extension automatically:
- Detects agent extensions on startup
- Reads `.agentrules` from workspace root
- Injects rules when agents activate
- Re-injects when workspace changes

## Configuration

```json
{
  "agent-rules.autoInject": true,
  "agent-rules.autoInjectChat": true,
  "agent-rules.detectedAgents": ["cursor", "copilot", "codex", "gemini"]
}
```

## Security

⚠️ **Important**: `.agentrules` files are automatically added to `.gitignore` to prevent prompt injection attacks.

## License

MIT

## Repository

https://github.com/yourusername/agent-rules-extension

