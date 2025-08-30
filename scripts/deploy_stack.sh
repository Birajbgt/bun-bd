#!/bin/bash
set -e

ENVIRONMENT=$1
IMAGE_TAG=$2

if [ -z "$ENVIRONMENT" ] || [ -z "$IMAGE_TAG" ]; then
    echo "[ERROR] Environment or image tag not provided"
    exit 1
fi

STACK_NAME="gotravel_$ENVIRONMENT"

echo "[INFO] Deploying stack $STACK_NAME with image $IMAGE_TAG"

# Export the image tag for docker-compose
export IMAGE_TAG="$IMAGE_TAG"

# Deploy the stack
docker stack deploy \
    --with-registry-auth \
    --compose-file "docker/compose.$ENVIRONMENT.yaml" \
    "$STACK_NAME"

if [ $? -eq 0 ]; then
    echo "[INFO] Stack $STACK_NAME deployed successfully"
else
    echo "[ERROR] Failed to deploy stack $STACK_NAME"
    exit 1
fi
