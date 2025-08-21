#!/usr/bin/env bash
set -euo pipefail

ENVIRONMENT="$1"

TIMESTAMP=$(date +%s)
NEW_CONFIG="${ENVIRONMENT}_env_config_${TIMESTAMP}"

echo "[INFO] Creating new config: $NEW_CONFIG"
docker config create "$NEW_CONFIG" .env

SERVICE_NAME="gotravel_${ENVIRONMENT}_backend"

echo "[INFO] Updating service $SERVICE_NAME with new config"
docker service update \
  --config-add "$NEW_CONFIG" \
  --config-rm "${ENVIRONMENT}_env_config" \
  "$SERVICE_NAME"

echo "[INFO] Cleaning up old configs..."
OLD_CONFIG=$(docker config ls --format '{{.Name}}' | grep "^${ENVIRONMENT}_env_config" | sort | head -n -1)
if [[ -n "$OLD_CONFIG" ]]; then
  docker config rm "$OLD_CONFIG" || true
fi

echo "::set-output name=config_name::$NEW_CONFIG"
