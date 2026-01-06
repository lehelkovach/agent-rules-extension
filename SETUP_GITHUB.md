# Setting Up GitHub Repository

## Step 1: Create Repository on GitHub

1. Go to https://github.com/new
2. Repository name: `agent-rules-extension`
3. Description: "VS Code/Cursor extension for managing .agentrules and injecting them into coding agents"
4. Choose: Public or Private
5. **DO NOT** initialize with README, .gitignore, or license (we already have them)
6. Click "Create repository"

## Step 2: Add Remote and Push

```bash
cd /home/johncofax/Dev/git-source/agent-rules-extension

# Add remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/agent-rules-extension.git

# Or if using SSH:
# git remote add origin git@github.com:YOUR_USERNAME/agent-rules-extension.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Step 3: Copy Files from TTS Extension

After setting up the repo structure, copy these files from `cursor-tts-extension`:

```bash
# From cursor-tts-extension directory
cp src/agent-detector.ts ../agent-rules-extension/src/
cp src/chat-injector.ts ../agent-rules-extension/src/
cp .cursorrules.template ../agent-rules-extension/
cp AGENT_*.md ../agent-rules-extension/
cp CHAT_INJECTION.md ../agent-rules-extension/
cp WORKSPACE_SETUP.md ../agent-rules-extension/
```

## Step 4: Set Up Extension Structure

1. Create `package.json` (see AGENT_RULES_EXTENSION_GUIDE.md)
2. Create `tsconfig.json`
3. Create `src/extension.ts`
4. Install dependencies: `npm install`
5. Compile: `npm run compile`

## Step 5: Commit and Push

```bash
git add .
git commit -m "Add agent rules extension implementation"
git push
```

## Quick Setup Script

```bash
#!/bin/bash
# Run from agent-rules-extension directory

# Set your GitHub username
GITHUB_USER="your-username"

# Add remote
git remote add origin https://github.com/${GITHUB_USER}/agent-rules-extension.git

# Push
git branch -M main
git push -u origin main
```

