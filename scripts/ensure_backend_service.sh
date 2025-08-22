#!/usr/bin/env bash
set -euo pipefail

[[ $# -ne 2 ]] && { echo "[ERROR] Usage: $0 <environment> <image>"; exit 1; }
ENVIRONMENT="$1"
IMAGE="$2"
SERVICE_NAME="gotravel_${ENVIRONMENT}_backend"
CONFIG_FILE="docker/compose.${ENVIRONMENT}.yaml"
CONFIG_NAME="${ENVIRONMENT}_env_config"

# Validate environment name
[[ ! "$ENVIRONMENT" =~ ^[a-zA-Z0-9_-]+$ ]] && { echo "[ERROR] Invalid environment name: $ENVIRONMENT"; exit 1; }

# Check Docker
docker info >/dev/null 2>&1 || { echo "[ERROR] Docker not running"; exit 1; }

# Check compose/config file exists
echo "[INFO] Checking compose file: $CONFIG_FILE"
[[ ! -f "$CONFIG_FILE" ]] && { echo "[ERROR] Missing file: $CONFIG_FILE"; exit 1; }

# Ensure Docker config exists
echo "[INFO] Ensuring config: $CONFIG_NAME"
docker config ls --format '{{.Name}}' | grep -q "^${CONFIG_NAME}$" \
  && echo "[INFO] Config $CONFIG_NAME exists" \
  || { docker config create "$CONFIG_NAME" "$CONFIG_FILE" && echo "[INFO] Created config $CONFIG_NAME"; }

# Check if image exists locally
if ! docker image inspect "$IMAGE" >/dev/null 2>&1; then
    echo "[INFO] Image $IMAGE not found locally. Attempting to pull..."
    docker pull "$IMAGE" || { echo "[ERROR] Failed to pull image $IMAGE"; exit 1; }
fi

# Check if service exists
echo "[INFO] Checking service: $SERVICE_NAME"
if docker service ls --format '{{.Name}}' | grep -q "^${SERVICE_NAME}$"; then
    echo "[INFO] Service $SERVICE_NAME exists, skipping creation"
else
    echo "[INFO] Creating service $SERVICE_NAME with 0 replicas (safe start)"
    docker service create \
        --name "$SERVICE_NAME" \
        --config source="$CONFIG_NAME",target=/app/.env \
        --replicas 0 \
        --with-registry-auth "$IMAGE" \
        || { echo "[ERROR] Failed to create service $SERVICE_NAME"; exit 1; }
    echo "[INFO] Service $SERVICE_NAME created with 0 replicas. You can scale it up after verifying image and config."
fi
