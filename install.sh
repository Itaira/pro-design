#!/bin/bash
# Installs the pro-design skill for Claude Code into ~/.claude/skills.
set -e
here=$(cd "$(dirname "$0")" && pwd); to="$HOME/.claude/skills"; old="$HOME/.claude/backups/before-pro-design-$(date +%Y%m%d-%H%M%S)"
command -v node >/dev/null && command -v npm >/dev/null || { echo "Install Node.js first: https://nodejs.org"; exit 1; }
mkdir -p "$to"
for s in pro-design hallmark; do
  if [ -e "$to/$s" ]; then mkdir -p "$old"; mv "$to/$s" "$old/"; echo "Your old $s was moved to $old"; fi
  cp -R "$here/skills/$s" "$to/"
done
chmod +x "$to/pro-design/tools/check.sh"
echo "Installing the browser driver..."
(cd "$to/pro-design/tools" && npm ci --silent --no-audit --no-fund)
# Transitions.dev is free to use, but its license doesn't allow passing the library on, so it comes from its own repository.
echo "Downloading Transitions from its author..."
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
if curl -fsSL -m 60 "https://codeload.github.com/Jakubantalik/transitions.dev/tar.gz/c9e195088f3d7018d29f859e0e6d1d7d8634355a" | tar xz -C "$tmp" 2>/dev/null; then
  src=$(echo "$tmp"/*/skills/transitions-dev); cp -R "$src" "$to/pro-design/references/transitions"
  mv "$to/pro-design/references/transitions/SKILL.md" "$to/pro-design/references/transitions/GUIDE.md"
  [ -f "$to/pro-design/references/transitions/LICENSE.txt" ] || cp "$tmp"/*/LICENSE* "$to/pro-design/references/transitions/" 2>/dev/null || true
else echo "Could not download Transitions. Everything else works; run this again later to add it."; fi
if [ -z "$CHROME_PATH" ] && [ ! -e "/Applications/Google Chrome.app" ]; then echo "Google Chrome was not found in its usual Mac location. Install it, or set CHROME_PATH to your Chrome."; fi
echo; echo "Done. Start a new Claude Code session and type: /pro-design a site for my bakery"
