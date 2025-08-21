#!/usr/bin/env bash
set -euo pipefail

ENVIRONMENT="$1"
IMAGE_TAG="$2"
CONFIG_NAME="$3"

echo "[INFO] Deploying stack gotravel_${ENVIRONMENT}"
echo "[INFO] Using image: $IMAGE_TAG"
echo "[INFO] Using config: $CONFIG_NAME"

docker pull "$IMAGE_TAG"

docker stack deploy \
  --with-registry-auth \
  --compose-file "docker/compose.${ENVIRONMENT}.yaml" \
  "gotravel_${ENVIRONMENT}"
