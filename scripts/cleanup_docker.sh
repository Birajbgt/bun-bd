#!/bin/bash
set -e

echo "[INFO] Starting Docker cleanup..."

# Remove stopped containers
echo "[INFO] Removing stopped containers..."
docker container prune -f

# Remove unused networks
echo "[INFO] Removing unused networks..."
docker network prune -f

# Remove dangling/unused images
echo "[INFO] Removing dangling images..."
docker image prune -f

# Remove unused images older than 24 hours
echo "[INFO] Removing unused images older than 24 hours..."
docker image prune -a -f --filter "until=24h"

# Remove unused volumes
echo "[INFO] Removing unused volumes..."
docker volume prune -f

# Show disk usage after cleanup
echo "[INFO] Docker disk usage after cleanup:"
docker system df

echo "[INFO] Docker cleanup completed successfully"
