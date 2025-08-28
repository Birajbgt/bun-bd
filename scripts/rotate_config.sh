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

    # If no config file provided and no current config, exit
    if [ -z "$CONFIG_FILE" ]; then
        echo "ERROR: No current config exists and no config file provided"
        echo "Please provide a config file: $0 $ENVIRONMENT /path/to/config/file"
        exit 1
    fi

    # Create initial config from file
    echo "Creating initial config from file: $CONFIG_FILE"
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

# Create timestamped backup config
echo "Creating timestamped backup: $TIMESTAMPED_CONFIG_NAME"
# Create a temporary file to store the config content
TEMP_FILE=$(mktemp)
docker config inspect $CURRENT_CONFIG --pretty > "$TEMP_FILE"
# Try to get the actual config content - Docker configs are stored as plain text
if ! docker config inspect $CURRENT_CONFIG --format '{{printf "%s" .Spec.Data}}' > "${TEMP_FILE}.data" 2>/dev/null; then
    echo "ERROR: Could not retrieve config data from $CURRENT_CONFIG"
    rm -f "$TEMP_FILE" "${TEMP_FILE}.data"
    exit 1
fi
docker config create $TIMESTAMPED_CONFIG_NAME "${TEMP_FILE}.data"
rm -f "$TEMP_FILE" "${TEMP_FILE}.data"

# If we have a new config file, use it; otherwise use current config content
if [ -n "$CONFIG_FILE" ] && [ -f "$CONFIG_FILE" ]; then
    echo "Creating new config from file: $CONFIG_FILE"
    TEMP_CONFIG_NAME="${NEW_CONFIG_NAME}_temp_$(date +%s)"
    docker config create $TEMP_CONFIG_NAME $CONFIG_FILE
    CONFIG_SOURCE=$TEMP_CONFIG_NAME
else
    echo "Using current config content for rotation"
    CONFIG_SOURCE=$TIMESTAMPED_CONFIG_NAME
fi

# Update service to use new config
echo "Updating service $SERVICE_NAME..."
docker service update --config-rm $CURRENT_CONFIG --config-add source=$CONFIG_SOURCE,target=/app/config $SERVICE_NAME

# Wait for the update to complete
echo "Waiting for service update to complete..."
sleep 10

# Create the final config with the standard name
if [ "$CONFIG_SOURCE" != "$TIMESTAMPED_CONFIG_NAME" ]; then
    # We used a temp config from file, now create the standard name
    TEMP_FILE2=$(mktemp)
    if ! docker config inspect $CONFIG_SOURCE --format '{{printf "%s" .Spec.Data}}' > "$TEMP_FILE2" 2>/dev/null; then
        echo "ERROR: Could not retrieve config data from $CONFIG_SOURCE"
        rm -f "$TEMP_FILE2"
        exit 1
    fi
    docker config create $NEW_CONFIG_NAME "$TEMP_FILE2"
    rm -f "$TEMP_FILE2"

    # Update service to use the standard config name
    docker service update --config-rm $CONFIG_SOURCE --config-add source=$NEW_CONFIG_NAME,target=/app/config $SERVICE_NAME

    # Remove temp config
    docker config rm $CONFIG_SOURCE

    # Wait again
    sleep 5
fi

# Remove old config
echo "Removing old config: $CURRENT_CONFIG"
if docker config rm $CURRENT_CONFIG 2>/dev/null; then
    echo "SUCCESS: Removed old config: $CURRENT_CONFIG"
else
    echo "WARNING: Could not remove old config $CURRENT_CONFIG (it might still be in use)"
fi

echo "SUCCESS: Config rotation completed successfully!"
echo "Active config: $NEW_CONFIG_NAME"
echo "Backup created: $TIMESTAMPED_CONFIG_NAME"
