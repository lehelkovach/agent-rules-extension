# Workspace Setup for Agent Integration

## Overview

Cursor and VS Code agents can read workspace-specific configuration files. This extension provides automatic integration with these files.

## Standard Agent Configuration Files

### 1. `.cursorrules` (Cursor-specific)

**Location:** Root of workspace  
**Purpose:** Cursor's AI agent reads this file automatically  
**Usage:** Contains rules and instructions for the Cursor agent

**To add TTS instructions to your workspace:**

1. **Automatic (Recommended):**
   - Open Command Palette: `Ctrl+Shift+P`
   - Run: `Cursor TTS: Add TTS Instructions to .cursorrules`
   - This will create or append to `.cursorrules` in your workspace root

2. **Manual:**
   - Copy `.cursorrules.template` from the extension to your workspace root as `.cursorrules`
   - Or manually add the TTS instructions from the template

### 2. `.vscode/settings.json` (VS Code/Cursor)

**Location:** `.vscode/settings.json` in workspace  
**Purpose:** Workspace-specific settings  
**Usage:** Configure extension settings per workspace

**Example:**
```json
{
  "cursor-tts.enabled": true,
  "cursor-tts.rate": 150,
  "cursor-tts.engine": "system"
}
```

### 3. `.vscode/extensions.json` (Recommended Extensions)

**Location:** `.vscode/extensions.json` in workspace  
**Purpose:** Recommend extensions to workspace users  
**Usage:** Suggest this extension to team members

**Example:**
```json
{
  "recommendations": [
    "your-publisher-id.cursor-tts-extension"
  ]
}
```

## How Agents Discover TTS Extension

### Method 1: Via `.cursorrules` (Cursor)

Cursor's agent automatically reads `.cursorrules` at the start of each session. If you include TTS instructions there, the agent will use them.

### Method 2: Via Extension Detection (Programmatic)

Agents can check if the extension is installed:

```typescript
const extension = vscode.extensions.getExtension('cursor-tts-extension');
if (extension) {
  const config = vscode.workspace.getConfiguration('cursor-tts');
  const isEnabled = config.get('enabled', true);
  // Use TTS commands if enabled
}
```

### Method 3: Via Command (Runtime)

Agents can check availability at runtime:

```typescript
const availability = await vscode.commands.executeCommand('cursor-tts.checkAvailable');
if (availability?.enabled) {
  // Use TTS commands
}
```

## Quick Setup

### For New Workspaces

1. Install the extension
2. Run: `Cursor TTS: Add TTS Instructions to .cursorrules`
3. Done! Agents will now use TTS automatically

### For Existing Workspaces

1. Install the extension
2. Run: `Cursor TTS: Add TTS Instructions to .cursorrules`
3. The command will append to existing `.cursorrules` if present

## What Gets Added to `.cursorrules`

The template includes:
- Instructions to check if TTS is available
- All available TTS commands with examples
- Usage guidelines and best practices
- Example integration code
- Error handling patterns

## Verification

After setup, verify it works:

1. Open a chat with Cursor agent
2. Ask it to make a code change
3. It should provide an audio summary after completion
4. Check Debug Console for TTS command calls

## Team Collaboration

To share TTS setup with your team:

1. Add `.cursorrules` to your repository (commit it)
2. Add `.vscode/extensions.json` with extension recommendation
3. Team members will get prompted to install the extension
4. Agents will automatically use TTS when enabled

## Customization

You can customize the `.cursorrules` file to:
- Add project-specific TTS usage patterns
- Define when to use TTS vs silent mode
- Set custom summary formats
- Add team-specific guidelines

## Troubleshooting

**Agent not using TTS:**
- Check if `.cursorrules` exists and contains TTS instructions
- Verify extension is installed and enabled
- Check `cursor-tts.enabled` in settings
- Reload Cursor window

**TTS commands not working:**
- Test manually: `Ctrl+Shift+P` → `Cursor TTS: Test`
- Check Output panel for errors
- Verify system TTS is installed

