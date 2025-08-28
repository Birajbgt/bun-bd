#!/bin/bash

set -e

# Check if environment parameter is provided
if [ -z "$1" ]; then
    echo "Usage: $0 <environment> [config_file_path]"
    echo "Example: $0 develop"
    echo "Example: $0 develop ./config.json"
    exit 1
fi

ENVIRONMENT="$1"
CONFIG_FILE="$2"
SERVICE_NAME="gotravel_${ENVIRONMENT}_backend"
NEW_CONFIG_NAME="${ENVIRONMENT}_backend_config"
TIMESTAMPED_CONFIG_NAME="${ENVIRONMENT}_backend_config.$(date +%s)"

echo "Starting config rotation for service: $SERVICE_NAME"

# Check if service exists
if ! docker service inspect $SERVICE_NAME >/dev/null 2>&1; then
    echo "ERROR: Service $SERVICE_NAME not found"
    exit 1
fi

# Get current service configuration
echo "Getting current service config..."
CURRENT_CONFIG=$(docker service inspect $SERVICE_NAME --format '{{range .Spec.TaskTemplate.ContainerSpec.Configs}}{{.ConfigName}}{{end}}' 2>/dev/null || echo "")

if [ -z "$CURRENT_CONFIG" ]; then
    echo "WARNING: No current config found for service $SERVICE_NAME"

    if [ -z "$CONFIG_FILE" ]; then
        echo "ERROR: No current config exists and no config file provided"
        exit 1
    fi

    if [ ! -f "$CONFIG_FILE" ]; then
        echo "ERROR: Config file not found: $CONFIG_FILE"
        exit 1
    fi

    docker config create $NEW_CONFIG_NAME $CONFIG_FILE
    docker service update --config-add source=$NEW_CONFIG_NAME,target=/app/config $SERVICE_NAME
    echo "SUCCESS: Initial config created and applied: $NEW_CONFIG_NAME"
    exit 0
else
    echo "Current config: $CURRENT_CONFIG"
fi

# Create timestamped backup
echo "Creating timestamped backup: $TIMESTAMPED_CONFIG_NAME"
TEMP_FILE=$(mktemp)
docker config inspect $CURRENT_CONFIG --format '{{printf "%s" .Spec.Data}}' > "$TEMP_FILE"
docker config create $TIMESTAMPED_CONFIG_NAME "$TEMP_FILE"
rm -f "$TEMP_FILE"

# Determine config source
if [ -n "$CONFIG_FILE" ] && [ -f "$CONFIG_FILE" ]; then
    echo "Using new config file: $CONFIG_FILE"
    docker config create $NEW_CONFIG_NAME $CONFIG_FILE
else
    echo "Using current config content for rotation"
    TEMP_FILE2=$(mktemp)
    docker config inspect $CURRENT_CONFIG --format '{{printf "%s" .Spec.Data}}' > "$TEMP_FILE2"
    docker config create $NEW_CONFIG_NAME "$TEMP_FILE2"
    rm -f "$TEMP_FILE2"
fi

# Check if service is currently paused and handle it
UPDATE_STATE=$(docker service inspect $SERVICE_NAME --format '{{.UpdateStatus.State}}' 2>/dev/null || echo "")
if [ "$UPDATE_STATE" = "paused" ]; then
    echo "WARNING: Service is currently paused. Attempting to resume..."
    docker service update --force $SERVICE_NAME || true
    sleep 5
fi

# Update service
echo "Updating service $SERVICE_NAME..."
if ! docker service update --config-rm $CURRENT_CONFIG --config-add source=$NEW_CONFIG_NAME,target=/app/config $SERVICE_NAME; then
    echo "WARNING: Service update failed, checking if paused..."

    # Check if update is paused and try to continue
    UPDATE_STATE=$(docker service inspect $SERVICE_NAME --format '{{.UpdateStatus.State}}' 2>/dev/null || echo "")
    if [ "$UPDATE_STATE" = "paused" ]; then
        echo "Service update paused. Forcing continuation..."
        docker service update --force $SERVICE_NAME
    fi
fi

# Wait for update
echo "Waiting for service update..."
sleep 15

# Check final state
FINAL_STATE=$(docker service inspect $SERVICE_NAME --format '{{.UpdateStatus.State}}' 2>/dev/null || echo "")
if [ "$FINAL_STATE" = "paused" ]; then
    echo "WARNING: Service is still paused. Manual intervention may be required."
    echo "You can try: docker service update --force $SERVICE_NAME"
    echo "Or rollback: docker service rollback $SERVICE_NAME"
fi

# Remove old config
echo "Removing old config: $CURRENT_CONFIG"
docker config rm $CURRENT_CONFIG || echo "WARNING: Could not remove old config"

echo "SUCCESS: Config rotation completed"
echo "Active config: $NEW_CONFIG_NAME"
echo "Backup created: $TIMESTAMPED_CONFIG_NAME"
