#!/usr/bin/env bash
set -euo pipefail

[[ $# -ne 2 ]] && { echo "[ERROR] Usage: $0 <environment> <image>"; exit 1; }
ENVIRONMENT="$1" IMAGE="$2"
SERVICE_NAME="gotravel_${ENVIRONMENT}_backend"
CONFIG_FILE="docker/compose.${ENVIRONMENT}.yaml"
CONFIG_NAME="${ENVIRONMENT}_env_config"

[[ ! "$ENVIRONMENT" =~ ^[a-zA-Z0-9_-]+$ ]] && { echo "[ERROR] Invalid environment name: $ENVIRONMENT"; exit 1; }
docker info >/dev/null 2>&1 || { echo "[ERROR] Docker not running"; exit 1; }

echo "[INFO] Checking compose file: $CONFIG_FILE"
[[ ! -f "$CONFIG_FILE" ]] && { echo "[ERROR] Missing file: $CONFIG_FILE"; exit 1; }

echo "[INFO] Ensuring config: $CONFIG_NAME"
docker config ls --format '{{.Name}}' | grep -q "^${CONFIG_NAME}$" && echo "[INFO] Config $CONFIG_NAME exists" || { docker config create "$CONFIG_NAME" "$CONFIG_FILE" && echo "[INFO] Created config $CONFIG_NAME" || { echo "[ERROR] Failed to create config $CONFIG_NAME"; exit 1; }; }

echo "[INFO] Checking service: $SERVICE_NAME"
docker service ls --format '{{.Name}}' | grep -q "^${SERVICE_NAME}$" && echo "[INFO] Service $SERVICE_NAME exists, skipping creation" || { docker service create --name "$SERVICE_NAME" --config source="$CONFIG_NAME",target=/app/.env --with-registry-auth "$IMAGE" && echo "[INFO] Created service $SERVICE_NAME" || { echo "[ERROR] Failed to create service $SERVICE_NAME"; exit 1; }; }