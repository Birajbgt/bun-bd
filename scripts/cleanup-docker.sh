#!/bin/bash
set -e

echo "[INFO] Starting Docker cleanup..."

# Remove unused images (dangling images)
echo "[INFO] Removing dangling images..."
docker image prune -f

# Remove unused images older than 24 hours (optional)
echo "[INFO] Removing unused images older than 24 hours..."
docker image prune -a -f --filter "until=24h"

# Show disk usage after cleanup
echo "[INFO] Docker disk usage after cleanup:"
docker system df

echo "[INFO] Docker cleanup completed successfully"
