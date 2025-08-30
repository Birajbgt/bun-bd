#!/bin/bash
set -e

ENVIRONMENT=$1

if [ -z "$ENVIRONMENT" ]; then
    echo "[ERROR] Environment not provided"
    exit 1
fi

STACK_NAME="gotravel_$ENVIRONMENT"
SERVICE_NAME="${STACK_NAME}_backend"
MAX_ATTEMPTS=30
ATTEMPT=0

echo "[INFO] Verifying service $SERVICE_NAME is running..."

while [ $ATTEMPT -lt $MAX_ATTEMPTS ]; do
    ATTEMPT=$((ATTEMPT + 1))
    echo "[INFO] Attempt $ATTEMPT of $MAX_ATTEMPTS"

    # Get service status
    SERVICE_STATUS=$(docker service ps "$SERVICE_NAME" --filter "desired-state=running" --format "{{.CurrentState}}" --no-trunc)

    if echo "$SERVICE_STATUS" | grep -q "Running"; then
        echo "[SUCCESS] Service $SERVICE_NAME is running successfully!"

        # Show detailed service information
        echo "[INFO] Service details:"
        docker service ps "$SERVICE_NAME" --format "table {{.Name}}\t{{.Image}}\t{{.Node}}\t{{.CurrentState}}"

        # Show service logs (last 10 lines)
        echo "[INFO] Recent service logs:"
        docker service logs --tail 10 "$SERVICE_NAME" || echo "[WARN] Could not retrieve service logs"

        exit 0
    elif echo "$SERVICE_STATUS" | grep -q "Failed\|Rejected\|Shutdown"; then
        echo "[ERROR] Service $SERVICE_NAME failed to start!"
        echo "[ERROR] Service status:"
        docker service ps "$SERVICE_NAME" --no-trunc
        exit 1
    else
        echo "[INFO] Service is still starting... Current state: $SERVICE_STATUS"
        sleep 10
    fi
done

echo "[ERROR] Service $SERVICE_NAME did not start within the timeout period"
echo "[ERROR] Final service status:"
docker service ps "$SERVICE_NAME" --no-trunc
exit 1
