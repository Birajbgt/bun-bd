#!/usr/bin/env bash
set -euo pipefail

# Check if environment argument is provided
[[ $# -ne 1 ]] && { echo "[ERROR] Usage: $0 <environment>"; exit 1; }
ENVIRONMENT="$1"

# Check if .env file exists
[[ ! -f .env ]] && { echo "[ERROR] Missing .env file"; exit 1; }

TIMESTAMP=$(date +%s)
NEW_CONFIG="${ENVIRONMENT}_env_config_${TIMESTAMP}"
SERVICE_NAME="gotravel_${ENVIRONMENT}_backend"

echo "[INFO] Creating new config: $NEW_CONFIG"
docker config create "$NEW_CONFIG" .env || { echo "[ERROR] Failed to create config $NEW_CONFIG"; exit 1; }

echo "[INFO] Looking for old configs for service $SERVICE_NAME"
OLD_CONFIGS=$(docker service inspect "$SERVICE_NAME" --format '{{range .Spec.TaskTemplate.ContainerSpec.Configs}}{{if eq .File.Name "/app/.env"}}{{.ConfigName}}{{end}}{{end}}' || true)

if [[ -n "$OLD_CONFIGS" ]]; then
    echo "[INFO] Removing old configs: $OLD_CONFIGS"
    for CONFIG in $OLD_CONFIGS; do
        docker service update --config-rm "$CONFIG" "$SERVICE_NAME" || { echo "[ERROR] Failed to remove config $CONFIG"; exit 1; }
    done
fi

echo "[INFO] Updating service $SERVICE_NAME with new config"
docker service update --config-add source="$NEW_CONFIG",target=/app/.env "$SERVICE_NAME" || { echo "[ERROR] Failed to update service $SERVICE_NAME"; exit 1; }

echo "[INFO] Cleaning up older configs"
docker config ls --format '{{.Name}}' | grep "^${ENVIRONMENT}_env_config_" | sort | head -n -1 | xargs -r docker config rm 2>/dev/null || true

[[ -n "${GITHUB_OUTPUT:-}" ]] && echo "config_name=$NEW_CONFIG" >> "$GITHUB_OUTPUT" || echo "[INFO] GITHUB_OUTPUT not set, skipping output"
