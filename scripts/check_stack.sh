#!/bin/bash
set -e

ENVIRONMENT=$1

if [ -z "$ENVIRONMENT" ]; then
    echo "[ERROR] Environment not provided"
    exit 1
fi

STACK_NAME="gotravel_$ENVIRONMENT"

echo "[INFO] Validating deployment for stack $STACK_NAME"

# Check if stack exists
if ! docker stack ls | grep -q "$STACK_NAME"; then
    echo "[ERROR] Stack $STACK_NAME not found"
    exit 1
fi

# Show stack services
echo "[INFO] Stack services:"
docker stack services "$STACK_NAME"

echo "[INFO] Stack validation completed successfully"
