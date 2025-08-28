#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 1 ]]; then
  echo "[ERROR] Usage: $0 <environment>"
  exit 1
fi

ENV="$1"
SERVICE="gotravel_${ENV}_backend"
CONFIG_PREFIX="${ENV}_env_config"
CONFIG_PATH="/config/path/in/container"

echo "[INFO] Rotating config for environment: $ENV"

# Create new config
NEW_CONFIG="${CONFIG_PREFIX}_$(date +%s)"
echo "new config content here" | docker config create "$NEW_CONFIG" -
echo "[INFO] Created new config: $NEW_CONFIG"

#  Update service
docker service update \
  --config-rm "$CONFIG_PREFIX" \
  --config-add source="$NEW_CONFIG",target="$CONFIG_PATH" \
  "$SERVICE"
echo "[INFO] Service $SERVICE updated to use $NEW_CONFIG"

#  Remove old configs
OLD_CONFIGS=$(docker config ls --format '{{.Name}}' | grep "$CONFIG_PREFIX" | grep -v "$NEW_CONFIG" || true)
if [[ -n "$OLD_CONFIGS" ]]; then
  echo "[INFO] Removing old configs:"
  echo "$OLD_CONFIGS"
  echo "$OLD_CONFIGS" | xargs -r docker config rm
fi

echo "[INFO] Config rotation completed successfully."
