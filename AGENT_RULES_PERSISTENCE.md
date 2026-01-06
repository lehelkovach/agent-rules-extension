# Agent Rules Persistence

## How It Works

The extension automatically injects `.agentrules` into agent extensions **every time** they activate, ensuring persistence across:

- ✅ Workspace reloads
- ✅ Cursor/VS Code restarts
- ✅ Agent extension activations
- ✅ `.agentrules` file changes
- ✅ New agent extensions being installed

## Persistence Mechanism

### 1. **Automatic Injection on Activation**

When the TTS extension activates:
- It scans for all agent extensions (Cursor, Copilot, Codex, etc.)
- Reads `.agentrules` from workspace root
- Injects rules into active agents immediately
- Sets up watchers for inactive agents

### 2. **File Watcher**

The extension watches for:
- `.agentrules` file changes → Re-injects into all agents
- `.agentrules` file creation → Injects into all agents
- Workspace folder changes → Re-scans and injects

### 3. **Extension Activation Watcher**

The extension monitors:
- New extensions being installed → Checks if they're agents and injects
- Extensions activating → Injects rules when they become active
- Workspace changes → Re-injects on workspace reload

### 4. **Retry Mechanism**

If an agent isn't ready when first checked:
- Waits 3 seconds and retries
- Continues monitoring for activation
- Injects as soon as agent becomes available

## Configuration

### Enable/Disable Auto-Injection

In settings (`Ctrl+,` → search "cursor-tts"):

```json
{
  "cursor-tts.autoInjectAgentRules": true  // Default: true
}
```

### Manual Injection

If auto-injection is disabled, you can manually inject:

1. **Create `.agentrules` file:**
   - Command: `Cursor TTS: Create .agentrules File`
   - Or manually create `.agentrules` in workspace root

2. **Agents will read it automatically** (if they support `.agentrules`)

## Verification

To verify persistence is working:

1. **Check Debug Console:**
   - Look for: "Found X agent extension(s), injecting .agentrules"
   - Should appear every time workspace loads

2. **Test with Agent:**
   - Make a code change via agent
   - Agent should use TTS if `.agentrules` contains TTS instructions
   - Reload workspace and test again - should still work

3. **Check File Watcher:**
   - Edit `.agentrules` file
   - Should see: ".agentrules file changed, re-injecting into agents"

## Agent Extension Detection

The extension detects agents by checking extension:
- **ID** (e.g., `github.copilot`, `cursor.cursor`)
- **Display Name** (e.g., "GitHub Copilot", "Cursor AI")
- **Description** (e.g., "AI coding assistant")

**Detected patterns:**
- `cursor`, `copilot`, `codex`, `agent`, `assistant`
- `ai.*coding`, `coding.*ai`
- `github.*copilot`, `tabnine`, `kite`, `intellicode`

## Limitations

### What Works:
- ✅ Automatic detection of agent extensions
- ✅ Injection on activation
- ✅ File watching and re-injection
- ✅ Workspace persistence

### What Doesn't Work (Yet):
- ❌ Direct modification of agent's internal prompt (requires agent support)
- ❌ Injection into agents that don't expose APIs
- ❌ Forcing agents to read `.agentrules` (agents must support it)

### Workaround:

If an agent doesn't automatically read `.agentrules`, you can:

1. **Use `.cursorrules`** (Cursor-specific):
   - Command: `Cursor TTS: Add TTS Instructions to .cursorrules`
   - Cursor agent reads this automatically

2. **Manual Integration:**
   - Include TTS instructions in agent's system prompt manually
   - Or configure agent extension settings if available

## Best Practices

1. **Create `.agentrules` once per workspace:**
   ```bash
   # Command: Cursor TTS: Create .agentrules File
   ```

2. **Commit `.agentrules` to repository:**
   - Share TTS setup with team
   - Everyone gets automatic injection

3. **Keep rules concise:**
   - Focus on essential instructions
   - Update as needed

4. **Test after workspace reload:**
   - Verify agents still use TTS
   - Check Debug Console for injection messages

## Troubleshooting

**Rules not being injected:**
- Check `cursor-tts.autoInjectAgentRules` is `true`
- Verify `.agentrules` exists in workspace root
- Check Debug Console for errors
- Reload window: `Ctrl+Shift+P` → `Developer: Reload Window`

**Agent not using rules:**
- Verify agent extension is detected (check Debug Console)
- Check if agent supports `.agentrules` or needs `.cursorrules`
- Try manual injection via `.cursorrules` for Cursor

**File changes not detected:**
- Check file watcher is active (should see messages in Debug Console)
- Try reloading window
- Verify file is in workspace root, not subdirectory

