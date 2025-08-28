#!/usr/bin/env bash
set -euo pipefail

[[ $# -ne 1 ]] && { echo "[ERROR] Usage: $0 <environment>"; exit 1; }
ENVIRONMENT="$1"

[[ ! -f .env ]] && { echo "[ERROR] Missing .env file"; exit 1; }

TIMESTAMP=$(date +%s)
NEW_CONFIG="${ENVIRONMENT}_env_config_${TIMESTAMP}"
SERVICE_NAME="gotravel_${ENVIRONMENT}_backend"

echo "[INFO] Creating new config: $NEW_CONFIG"
docker config create "$NEW_CONFIG" .env >/dev/null || { echo "[ERROR] Failed to create config $NEW_CONFIG"; exit 1; }

# Find currently attached /app/.env configs
OLD_CONFIGS=$(docker service inspect "$SERVICE_NAME" --format '{{range .Spec.TaskTemplate.ContainerSpec.Configs}}{{if eq .File.Name "/app/.env"}}{{.ConfigName}}{{end}}{{end}}' || true)

echo "[INFO] Updating $SERVICE_NAME with $NEW_CONFIG"
UPDATE_CMD="docker service update --config-add source=$NEW_CONFIG,target=/app/.env"
for CONFIG in $OLD_CONFIGS; do
  UPDATE_CMD+=" --config-rm $CONFIG"
done
$UPDATE_CMD "$SERVICE_NAME" || { echo "[ERROR] Failed to update service $SERVICE_NAME"; exit 1; }

echo "[INFO] Cleaning up older configs (keeping last 3)"
docker config ls --format '{{.Name}}' \
  | grep "^${ENVIRONMENT}_env_config_" \
  | sort -r \
  | tail -n +4 \
  | while read -r CONFIG; do
      echo "[INFO] Removing old config: $CONFIG"
      docker config rm "$CONFIG" >/dev/null 2>&1 || true
    done

# ✅ Proper GitHub Actions output
if [[ -n "${GITHUB_OUTPUT:-}" ]]; then
  echo "config_name=$NEW_CONFIG" >> "$GITHUB_OUTPUT"
else
  echo "[INFO] GITHUB_OUTPUT not set, skipping output"
fi

echo "[INFO] Config rotation completed for $SERVICE_NAME"
