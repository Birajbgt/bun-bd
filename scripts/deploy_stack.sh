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

# Deploy stack, updating existing services if they exist
docker stack deploy --with-registry-auth --compose-file "docker/compose.${ENVIRONMENT}.yaml" "gotravel_${ENVIRONMENT}" || { echo "[ERROR] Failed to deploy stack gotravel_${ENVIRONMENT}"; exit 1; }