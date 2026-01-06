# Agent Rules Security Guide

## ⚠️ IMPORTANT: Prompt Injection Prevention

**`.agentrules` files can contain sensitive instructions that modify agent behavior. They should be treated as security-sensitive and NOT committed to public repositories.**

## Why `.agentrules` Should Be Git-Ignored

1. **Prompt Injection Risk**: Malicious `.agentrules` files could:
   - Modify agent behavior without user knowledge
   - Inject malicious instructions into AI agents
   - Expose sensitive information
   - Bypass security controls

2. **Personal Configuration**: `.agentrules` often contains:
   - Personal preferences
   - Custom workflows
   - Sensitive project details
   - User-specific instructions

3. **Team Conflicts**: Different team members may have different rules

## Recommended Setup

### Step 1: Add to `.gitignore`

**IMPORTANT:** Add `.agentrules` to your `.gitignore` file:

```bash
# In your project root .gitignore
echo ".agentrules" >> .gitignore
```

Or manually add:
```
# Agent Rules - Prevent prompt injection
.agentrules
```

### Step 2: Create `.agentrules.example` (Optional)

If you want to share a template with your team:

```bash
# Create example file
cp .agentrules .agentrules.example

# Add example to git (not the actual rules)
git add .agentrules.example
```

### Step 3: Document in README

Add to your project README:

```markdown
## Agent Configuration

This project uses `.agentrules` for AI agent configuration.

**Security Note:** `.agentrules` is git-ignored to prevent prompt injection.
Copy `.agentrules.example` to `.agentrules` and customize for your needs.
```

## Automatic Setup

The extension can help you set this up:

1. **Create `.agentrules`:**
   - Command: `Cursor TTS: Create .agentrules File`
   - Creates the file in workspace root

2. **Add to `.gitignore` automatically:**
   - The extension will prompt you to add `.agentrules` to `.gitignore`
   - Or you can do it manually

## Security Best Practices

### ✅ DO:
- ✅ Add `.agentrules` to `.gitignore`
- ✅ Use `.agentrules.example` for templates
- ✅ Review `.agentrules` content regularly
- ✅ Keep rules minimal and focused
- ✅ Document what rules do

### ❌ DON'T:
- ❌ Commit `.agentrules` to public repos
- ❌ Share `.agentrules` without review
- ❌ Include sensitive information
- ❌ Use rules from untrusted sources
- ❌ Ignore security warnings

## Verification

Check if `.agentrules` is properly ignored:

```bash
# Check git status
git status

# Should NOT show .agentrules
# If it does, add to .gitignore:
echo ".agentrules" >> .gitignore
git add .gitignore
```

## For Teams

### Option 1: Individual Rules (Recommended)
- Each developer has their own `.agentrules`
- File is git-ignored
- Use `.agentrules.example` as template

### Option 2: Shared Rules (Use with Caution)
- Commit `.agentrules` to private repo only
- Review all changes carefully
- Use branch protection rules
- Require code review for changes

## Extension Security Features

The extension includes:

1. **Warning on Creation:**
   - Warns about adding to `.gitignore`
   - Offers to add automatically

2. **Git Status Check:**
   - Checks if file is tracked
   - Warns if not in `.gitignore`

3. **Security Documentation:**
   - This file
   - Inline warnings
   - README references

## Reporting Security Issues

If you discover a security issue with agent rules:

1. **Don't commit the malicious rules**
2. **Report to extension maintainer**
3. **Review your `.agentrules` file**
4. **Check git history if already committed**

## Additional Resources

- [OWASP Prompt Injection](https://owasp.org/www-community/attacks/Prompt_Injection)
- [Git Security Best Practices](https://git-scm.com/book/en/v2/Git-Tools-Signing-Your-Work)

