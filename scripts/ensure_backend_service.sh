#!/usr/bin/env bash
set -euo pipefail

ENVIRONMENT="$1"   # e.g. "develop" or "staging"
IMAGE="$2"

SERVICE_NAME="gotravel_${ENVIRONMENT}_backend"
CONFIG_FILE="docker/compose.${ENVIRONMENT}.yaml"
CONFIG_NAME="${ENVIRONMENT}_env_config"

echo "[INFO] Checking compose file..."
if [[ ! -f "$CONFIG_FILE" ]]; then
  echo "[ERROR] Missing file: $CONFIG_FILE"
  exit 1
fi

echo "[INFO] Ensuring Docker config exists: $CONFIG_NAME"
if ! docker config ls --format '{{.Name}}' | grep -q "^$CONFIG_NAME$"; then
  docker config create "$CONFIG_NAME" "$CONFIG_FILE"
  echo "[INFO] Created config $CONFIG_NAME"
else
  echo "[INFO] Config $CONFIG_NAME already exists"
fi

echo "[INFO] Checking if service exists: $SERVICE_NAME"
if docker service ls --format '{{.Name}}' | grep -q "^$SERVICE_NAME$"; then
  echo "[INFO] Service $SERVICE_NAME already exists. Skipping creation."
else
  echo "[INFO] Creating new service $SERVICE_NAME with image $IMAGE"
  docker service create \
    --name "$SERVICE_NAME" \
    --config source="$CONFIG_NAME",target=/app/.env \
    --with-registry-auth \
    "$IMAGE"
fi
