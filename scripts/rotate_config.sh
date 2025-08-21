#!/usr/bin/env bash
set -euo pipefail

# Check if environment argument is provided
[[ $# -ne 1 ]] && { echo "[ERROR] Usage: $0 <environment>"; exit 1; }
ENVIRONMENT="$1"

# Validate environment name
[[ ! "$ENVIRONMENT" =~ ^[a-zA-Z0-9_-]+$ ]] && { echo "[ERROR] Invalid environment name: $ENVIRONMENT"; exit 1; }

# Check if Docker is running
docker info >/dev/null 2>&1 || { echo "[ERROR] Docker not running"; exit 1; }

# Check if .env file exists
[[ ! -f .env ]] && { echo "[ERROR] Missing .env file"; exit 1; }

TIMESTAMP=$(date +%s)
NEW_CONFIG="${ENVIRONMENT}_env_config_${TIMESTAMP}"
SERVICE_NAME="gotravel_${ENVIRONMENT}_backend"

echo "[INFO] Creating new config: $NEW_CONFIG"
docker config create "$NEW_CONFIG" .env || { echo "[ERROR] Failed to create config $NEW_CONFIG"; exit 1; }

echo "[INFO] Looking for old config to remove..."
OLD_CONFIG=$(docker config ls --format '{{.Name}}' | grep "^${ENVIRONMENT}_env_config_" | sort | head -n -1 | tail -n 1 || true)

echo "[INFO] Updating service $SERVICE_NAME"
if ! docker service update ${OLD_CONFIG:+--config-rm "$OLD_CONFIG"} --config-add source="$NEW_CONFIG",target=/app/.env "$SERVICE_NAME"; then
  echo "[ERROR] Failed to update service $SERVICE_NAME"
  exit 1
fi

echo "[INFO] Cleaning up older configs..."
docker config ls --format '{{.Name}}' | grep "^${ENVIRONMENT}_env_config_" | sort | head -n -1 | xargs -r docker config rm || { echo "[ERROR] Failed to clean up older configs"; true; }

# Write to GITHUB_OUTPUT if defined, otherwise skip
[[ -n "${GITHUB_OUTPUT:-}" ]] && echo "config_name=$NEW_CONFIG" >> "$GITHUB_OUTPUT" || echo "[INFO] GITHUB_OUTPUT not set, skipping output"