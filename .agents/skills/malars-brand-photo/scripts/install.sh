#!/usr/bin/env bash
# Installs the malars-brand-photo skill globally for Claude (Code) and Google Antigravity.
# Usage: bash scripts/install.sh
set -euo pipefail

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
NAME="malars-brand-photo"

TARGETS=(
  "$HOME/.claude/skills"          # Claude Code - global skills
  "$HOME/.gemini/config/skills"   # Google Antigravity - global skills
)

for base in "${TARGETS[@]}"; do
  mkdir -p "$base"
  dest="$base/$NAME"
  rm -rf "${dest:?}"
  cp -R "$SRC" "$dest"
  echo "Installed -> $dest"
done

python3 -c "import PIL, numpy" 2>/dev/null || \
  echo "Note: run  pip install pillow numpy opencv-python  (opencv is optional)"
echo "Done. Restart Claude Code / Antigravity if they were open."
