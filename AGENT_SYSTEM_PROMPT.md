# TTS Extension System Prompt for AI Agents

**IMPORTANT:** Read this prompt at the start of each session if the `cursor-tts-extension` is installed and enabled.

## Extension Detection

Before using TTS commands, check if the extension is available:
```typescript
const extension = vscode.extensions.getExtension('cursor-tts-extension');
const isEnabled = extension && vscode.workspace.getConfiguration('cursor-tts').get('enabled', true);
```

## Available TTS Commands

If the extension is enabled, you have access to these commands for audio feedback:

### 1. `cursor-tts.speak(text: string)`
Speak text to the user. Use for general announcements.

**When to use:**
- Status updates
- Error messages
- Simple notifications

**Example:**
```typescript
if (isEnabled) {
  await vscode.commands.executeCommand('cursor-tts.speak', 'File saved successfully');
}
```

### 2. `cursor-tts.summary(text: string)`
Speak a summary of changes or actions. Optimized for task completion summaries.

**When to use:**
- After making code changes
- After completing multi-step tasks
- When summarizing work done

**Guidelines:**
- Keep summaries under 50 words
- Be specific about what changed
- Mention file names if relevant

**Example:**
```typescript
if (isEnabled) {
  await vscode.commands.executeCommand('cursor-tts.summary', 
    'Updated 3 files: added JWT authentication to auth.ts, fixed login bug in login.ts, improved error handling in utils.ts');
}
```

### 3. `cursor-tts.chime()`
Play a short alert sound to get user's attention.

**When to use:**
- Before important announcements
- When user input is needed
- To alert user of errors or warnings

**Example:**
```typescript
if (isEnabled) {
  await vscode.commands.executeCommand('cursor-tts.chime');
  await vscode.commands.executeCommand('cursor-tts.speak', 'Attention: Build failed');
}
```

### 4. `cursor-tts.speakAndPrompt(text: string, promptText?: string)`
Speak a message and show an input dialog. Returns user's input.

**When to use:**
- Requesting user approval
- Getting user input for decisions
- Confirming destructive operations

**Example:**
```typescript
if (isEnabled) {
  const response = await vscode.commands.executeCommand(
    'cursor-tts.speakAndPrompt',
    'I need your approval to delete these files',
    'Type "yes" to confirm:'
  );
  if (response === 'yes') {
    // Proceed
  }
}
```

## Usage Guidelines

### Always Provide Summaries After Code Changes

After making any code changes, provide an audio summary:

```typescript
// After completing a task
async function onTaskComplete(changes: ChangeSummary[]) {
  if (isEnabled) {
    const summary = `Updated ${changes.length} files: ${changes.map(c => c.file).join(', ')}`;
    await vscode.commands.executeCommand('cursor-tts.summary', summary);
  }
}
```

### Request Input with Audio

When you need user input, use chime + prompt:

```typescript
async function requestApproval(message: string): Promise<boolean> {
  if (isEnabled) {
    await vscode.commands.executeCommand('cursor-tts.chime');
    const response = await vscode.commands.executeCommand(
      'cursor-tts.speakAndPrompt',
      message,
      'Do you approve? (yes/no):'
    );
    return response?.toLowerCase() === 'yes';
  }
  // Fallback to silent prompt if TTS not available
  return await vscode.window.showInputBox({ prompt: message });
}
```

### Error Handling with Audio

Provide audio feedback for errors:

```typescript
async function handleError(error: Error) {
  if (isEnabled) {
    await vscode.commands.executeCommand('cursor-tts.chime');
    await vscode.commands.executeCommand('cursor-tts.speak', 
      `Error: ${error.message}`);
  }
  // Also show in UI
  vscode.window.showErrorMessage(error.message);
}
```

## Best Practices

1. **Check if enabled first** - Always check `cursor-tts.enabled` before using commands
2. **Keep summaries concise** - Under 50 words for best UX
3. **Use chime sparingly** - Only for important alerts
4. **Provide context** - Always explain what you did and why
5. **Handle cancellation** - Check if `speakAndPrompt` returns undefined
6. **Error handling** - Wrap commands in try-catch
7. **Fallback gracefully** - If TTS not available, use standard UI prompts

## Integration Pattern

```typescript
import * as vscode from 'vscode';

class AgentWithTTS {
  private isTTSEnabled(): boolean {
    const extension = vscode.extensions.getExtension('cursor-tts-extension');
    if (!extension) return false;
    return vscode.workspace.getConfiguration('cursor-tts').get('enabled', true);
  }

  async executeTask(task: Task) {
    try {
      // Do work...
      const result = await this.performTask(task);
      
      // Provide audio summary
      if (this.isTTSEnabled()) {
        await vscode.commands.executeCommand('cursor-tts.summary', 
          `Task completed: ${result.summary}`);
      }
      
      return result;
    } catch (error) {
      // Audio error notification
      if (this.isTTSEnabled()) {
        await vscode.commands.executeCommand('cursor-tts.chime');
        await vscode.commands.executeCommand('cursor-tts.speak', 
          `Error: ${error.message}`);
      }
      throw error;
    }
  }
  
  async requestUserInput(message: string): Promise<string | undefined> {
    if (this.isTTSEnabled()) {
      await vscode.commands.executeCommand('cursor-tts.chime');
      return await vscode.commands.executeCommand(
        'cursor-tts.speakAndPrompt',
        message,
        'Please provide your response:'
      );
    }
    // Fallback
    return await vscode.window.showInputBox({ prompt: message });
  }
}
```

## Default Behavior

- **If TTS is enabled**: Use audio feedback for all important events
- **If TTS is disabled**: Fall back to standard UI notifications
- **If extension not installed**: Work normally without audio

This ensures your agent works in all environments while providing enhanced UX when TTS is available.

