#!/bin/bash

set -e

# Check if environment parameter is provided
if [ -z "$1" ]; then
    echo "Usage: $0 <environment>"
    echo "Example: $0 develop"
    exit 1
fi

ENVIRONMENT="$1"
SERVICE_NAME="${ENVIRONMENT}_backend"
NEW_CONFIG_NAME="${ENVIRONMENT}_backend_config"
TIMESTAMPED_CONFIG_NAME="${ENVIRONMENT}_backend_config.$(date +%s)"

echo "🔄 Starting config rotation for service: $SERVICE_NAME"

# Get current service configuration
echo "📋 Getting current service config..."
CURRENT_CONFIG=$(docker service inspect $SERVICE_NAME --format '{{range .Spec.TaskTemplate.ContainerSpec.Configs}}{{.ConfigName}}{{end}}' 2>/dev/null || echo "")

if [ -z "$CURRENT_CONFIG" ]; then
    echo "⚠️  No current config found for service $SERVICE_NAME"
else
    echo "📦 Current config: $CURRENT_CONFIG"
fi

# Create timestamped config (copy from current config if exists)
echo "🆕 Creating timestamped config: $TIMESTAMPED_CONFIG_NAME"
if [ -n "$CURRENT_CONFIG" ]; then
    # Get the current config content and create timestamped version
    docker config inspect $CURRENT_CONFIG --format '{{.Spec.Data}}' | base64 -d | docker config create $TIMESTAMPED_CONFIG_NAME -
else
    echo "⚠️  No existing config to copy from. Please create $TIMESTAMPED_CONFIG_NAME manually first."
    exit 1
fi

# Create/update the main config name (pointing to timestamped version)
echo "🔄 Creating/updating main config: $NEW_CONFIG_NAME"
if docker config inspect $NEW_CONFIG_NAME >/dev/null 2>&1; then
    echo "⚠️  Config $NEW_CONFIG_NAME already exists. Removing it first..."
    # Remove old main config (this will fail if service is using it, which is expected)
    docker config rm $NEW_CONFIG_NAME 2>/dev/null || true
fi

# Create new main config with same content as timestamped version
docker config inspect $TIMESTAMPED_CONFIG_NAME --format '{{.Spec.Data}}' | base64 -d | docker config create $NEW_CONFIG_NAME -

# Update service to use new config
echo "🔧 Updating service $SERVICE_NAME to use new config..."
docker service update --config-rm $CURRENT_CONFIG --config-add source=$NEW_CONFIG_NAME,target=/app/config $SERVICE_NAME

# Wait a moment for the update to take effect
sleep 5

# Remove old config if it exists and is different from new one
if [ -n "$CURRENT_CONFIG" ] && [ "$CURRENT_CONFIG" != "$NEW_CONFIG_NAME" ]; then
    echo "🗑️  Removing old config: $CURRENT_CONFIG"
    docker config rm $CURRENT_CONFIG || echo "⚠️  Could not remove old config $CURRENT_CONFIG (it might still be in use)"
fi

echo "✅ Config rotation completed successfully!"
echo "📦 New config: $NEW_CONFIG_NAME"
echo "🏷️  Timestamped backup: $TIMESTAMPED_CONFIG_NAME"
