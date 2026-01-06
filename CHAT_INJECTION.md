# Chat Injection Feature

## Overview

The extension can automatically inject `.agentrules` as the **first message** when agent chats initialize. This ensures agents read your rules before any conversation begins.

## Supported Agents

The extension detects and attempts to inject into:

1. **Cursor Agent** (`cursor.*`)
   - Uses `.cursorrules` file (read automatically by Cursor)
   - Also attempts chat message injection

2. **GitHub Copilot** (`github.copilot`, `copilot.*`)
   - Attempts to inject via chat commands/API

3. **OpenAI Codex** (`codex.*`, `openai.*`)
   - Attempts to inject via chat commands/API

4. **Google Gemini** (`gemini.*`)
   - Attempts to inject via chat commands/API

5. **Other AI Agents** (detected by name patterns)
   - Generic injection attempts

## How It Works

### 1. Detection

When the extension loads, it:
- Scans for installed agent extensions
- Checks for `.agentrules` file in workspace
- Monitors for new agent extensions being installed

### 2. Injection Methods

The extension tries multiple methods to inject rules:

**Method 1: Chat Commands**
```typescript
// Tries commands like:
- cursor.chat.sendMessage(rules)
- github.copilot.chat.sendMessage(rules)
- agent.chat.sendMessage(rules)
```

**Method 2: Agent API**
```typescript
// Tries agent extension exports:
- agent.exports.sendMessage(rules)
- agent.exports.setSystemPrompt(rules)
- agent.exports.chat.sendMessage(rules)
```

**Method 3: Cursor-Specific**
```typescript
// For Cursor, uses .cursorrules file
// Cursor reads this automatically on chat initialization
```

### 3. Timing

- **On Extension Load**: Scans for existing chats
- **On Agent Activation**: Injects when agent extension activates
- **On Chat Creation**: Attempts to inject when new chats are created
- **On Workspace Change**: Re-injects when workspace changes

## Configuration

### Enable/Disable

In settings (`Ctrl+,` → search "cursor-tts"):

```json
{
  "cursor-tts.autoInjectChatRules": true  // Default: true
}
```

### Create .agentrules

1. **Command:**
   - `Ctrl+Shift+P` → `Cursor TTS: Create .agentrules File`

2. **Manual:**
   - Create `.agentrules` in workspace root
   - Add your agent instructions

## Example .agentrules

```markdown
# Agent Rules

## TTS Integration

If cursor-tts-extension is enabled, use it for audio feedback:

\`\`\`typescript
const extension = vscode.extensions.getExtension('cursor-tts-extension');
const isTTSEnabled = extension && vscode.workspace.getConfiguration('cursor-tts').get('enabled', true);

// After code changes
if (isTTSEnabled) {
  await vscode.commands.executeCommand('cursor-tts.summary', 
    'Updated 3 files: added auth, fixed bug, improved error handling');
}
\`\`\`

## General Guidelines

- Always provide summaries after making changes
- Use audio feedback when TTS is available
- Keep summaries under 50 words
- Request user input with audio when needed
```

## How to Verify

1. **Check Debug Console:**
   - Look for: "Attempting to inject rules into [agent] chat..."
   - Success: "Successfully injected rules into [agent] chat"
   - Failure: "Could not inject into [agent] - no supported method found"

2. **Test with Agent:**
   - Open a new chat with Cursor/Copilot/etc.
   - Check if first message contains your rules
   - Or check if agent behavior matches your rules

3. **Check Status:**
   - View Output panel: `View > Output` → "Cursor TTS/STT Extension"
   - Look for injection status messages

## Limitations

### What Works:
- ✅ Cursor: Uses `.cursorrules` (automatic)
- ✅ Detection: Finds all major agents
- ✅ File watching: Re-injects on changes
- ✅ Persistence: Works across sessions

### What's Limited:
- ⚠️ **Chat Injection**: Depends on agent exposing chat APIs
- ⚠️ **GitHub Copilot**: Limited API access
- ⚠️ **Other Agents**: Varies by implementation

### Workarounds:

1. **For Cursor:**
   - Use `.cursorrules` (works automatically)
   - Cursor reads it on every chat initialization

2. **For Others:**
   - Extension attempts injection via available methods
   - May need agent-specific configuration
   - Check agent documentation for prompt injection methods

## Troubleshooting

**Rules not injecting:**
- Check `cursor-tts.autoInjectChatRules` is `true`
- Verify `.agentrules` exists in workspace root
- Check Debug Console for errors
- Verify agent extension is installed and active

**Agent not detected:**
- Check agent extension is installed
- Verify agent extension is enabled
- Check Output panel for detection messages

**Injection fails:**
- Agent may not expose chat API
- Try using `.cursorrules` for Cursor
- Check agent documentation for injection methods
- Some agents require manual configuration

## Best Practices

1. **Keep rules concise** - Long rules may not inject properly
2. **Test with each agent** - Different agents have different capabilities
3. **Use .cursorrules for Cursor** - Most reliable method
4. **Monitor Debug Console** - See what's working
5. **Update rules as needed** - Changes are detected automatically

## Security Note

⚠️ **Remember:** Add `.agentrules` to `.gitignore` to prevent prompt injection attacks!

The extension will warn you when creating `.agentrules` and offer to add it to `.gitignore` automatically.

