#!/usr/bin/env bash
set -euo pipefail

HUB_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
IDE="${1:-auto}"

echo "Installing MindSparQ Universal AI Skills OS from $HUB_ROOT..."
node "$HUB_ROOT/bin/msq-skills.mjs" install --ide "$IDE"

mkdir -p "$HOME/.local/bin"
cat > "$HOME/.local/bin/msq-skills" <<EOF
#!/usr/bin/env bash
exec node "$HUB_ROOT/bin/msq-skills.mjs" "\$@"
EOF
chmod +x "$HOME/.local/bin/msq-skills"

# Register 12-hour cron auto-update if crontab is available
if command -v crontab >/dev/null 2>&1; then
  CRON_JOB="0 */12 * * * node \"$HUB_ROOT/bin/msq-skills.mjs\" update --mode auto-on-pass >> \"$HOME/.mindsparq-skills-update.log\" 2>&1"
  (crontab -l 2>/dev/null | grep -v "msq-skills.mjs"; echo "$CRON_JOB") | crontab -
  echo "Enabled 12-hour cron auto-update & IDE skill auto-ingest."
fi

echo "Done! Run 'msq-skills doctor' to verify."
