#!/usr/bin/env bash
set -euo pipefail

ENVIRONMENT="$1"

TIMESTAMP=$(date +%s)
NEW_CONFIG="${ENVIRONMENT}_env_config_${TIMESTAMP}"

echo "[INFO] Creating new config: $NEW_CONFIG"
docker config create "$NEW_CONFIG" .env

SERVICE_NAME="gotravel_${ENVIRONMENT}_backend"

echo "[INFO] Looking for old config to remove..."
OLD_CONFIG=$(docker config ls --format '{{.Name}}' \
  | grep "^${ENVIRONMENT}_env_config_" \
  | sort \
  | tail -n 1)

echo "[INFO] Updating service $SERVICE_NAME"
docker service update \
  --config-add "$NEW_CONFIG" \
  ${OLD_CONFIG:+--config-rm "$OLD_CONFIG"} \
  "$SERVICE_NAME"

echo "[INFO] Cleaning up older configs..."
docker config ls --format '{{.Name}}' \
  | grep "^${ENVIRONMENT}_env_config_" \
  | sort \
  | head -n -1 \
  | xargs -r docker config rm || true

echo "config_name=$NEW_CONFIG" >> "$GITHUB_OUTPUT"
