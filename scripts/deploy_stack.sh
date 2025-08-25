#!/usr/bin/env bash
set -euo pipefail

# Check arguments
[[ $# -ne 3 ]] && { echo "[ERROR] Usage: $0 <environment> <image_tag> <config_name>"; exit 1; }

ENVIRONMENT="$1"
IMAGE_TAG="$2"
CONFIG_NAME="$3"

echo "[INFO] Deploying stack gotravel_${ENVIRONMENT}"
echo "[INFO] Using image: $IMAGE_TAG"
echo "[INFO] Using config: $CONFIG_NAME"

# Pull the image
docker pull "$IMAGE_TAG" || { echo "[ERROR] Failed to pull image $IMAGE_TAG"; exit 1; }

# Remove standalone service if it exists to avoid conflicts
echo "[INFO] Removing standalone service gotravel_${ENVIRONMENT}_backend if it exists"
docker service rm "gotravel_${ENVIRONMENT}_backend" 2>/dev/null || true

# Deploy stack, updating existing services if they exist
CONFIG_NAME="$CONFIG_NAME" IMAGE_TAG="$IMAGE_TAG" docker stack deploy --with-registry-auth --compose-file "docker/compose.${ENVIRONMENT}.yaml" "gotravel_${ENVIRONMENT}" || { echo "[ERROR] Failed to deploy stack gotravel_${ENVIRONMENT}"; exit 1; }