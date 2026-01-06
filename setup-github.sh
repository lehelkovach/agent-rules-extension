#!/bin/bash
# Setup script for connecting agent-rules-extension to GitHub

set -e

echo "🚀 Setting up GitHub repository for agent-rules-extension"
echo ""

# Get GitHub username
read -p "Enter your GitHub username: " GITHUB_USER

if [ -z "$GITHUB_USER" ]; then
    echo "❌ GitHub username is required"
    exit 1
fi

# Check if remote already exists
if git remote get-url origin >/dev/null 2>&1; then
    echo "⚠️  Remote 'origin' already exists:"
    git remote get-url origin
    read -p "Do you want to update it? (y/n): " UPDATE
    if [ "$UPDATE" = "y" ]; then
        git remote set-url origin "https://github.com/${GITHUB_USER}/agent-rules-extension.git"
    else
        echo "Keeping existing remote"
    fi
else
    # Add remote
    echo "📦 Adding GitHub remote..."
    git remote add origin "https://github.com/${GITHUB_USER}/agent-rules-extension.git"
fi

# Ensure we're on main branch
git branch -M main

echo ""
echo "✅ Remote configured!"
echo ""
echo "📋 Next steps:"
echo "1. Create the repository on GitHub:"
echo "   https://github.com/new"
echo "   Repository name: agent-rules-extension"
echo "   DO NOT initialize with README, .gitignore, or license"
echo ""
echo "2. Then run:"
echo "   git push -u origin main"
echo ""
read -p "Have you created the repository on GitHub? (y/n): " CREATED

if [ "$CREATED" = "y" ]; then
    echo ""
    echo "🚀 Pushing to GitHub..."
    git push -u origin main
    echo ""
    echo "✅ Successfully pushed to GitHub!"
    echo "   Repository: https://github.com/${GITHUB_USER}/agent-rules-extension"
else
    echo ""
    echo "⏸️  Run 'git push -u origin main' after creating the repository on GitHub"
fi

