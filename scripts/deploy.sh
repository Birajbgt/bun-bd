#!/bin/bash

set -e

# Get environment from argument or saved file
ENV=${1:-$(cat .env_name)}
IMAGE_TAG=$(cat .image_tag)

# Download environment variables
doppler secrets download --no-file --format env --config $ENV > .env

# Login to GitHub Container Registry
echo "$GITHUB_TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin

# Create Docker secrets (environment-specific)
echo "${POSTGRES_USER}" | docker secret create ${ENV}_postgres_user - 2>/dev/null || true
echo "${POSTGRES_PASSWORD}" | docker secret create ${ENV}_postgres_password - 2>/dev/null || true

# Create Docker config with timestamp
TIMESTAMP=$(date +%Y%m%d%H%M%S)
CONFIG_NAME="${ENV}_env_${TIMESTAMP}"
docker config create $CONFIG_NAME .env

# Update compose file to use new config and secrets
sed -i "s/${ENV}_env/$CONFIG_NAME/g" docker/compose.${ENV}.yml
sed -i "s/postgres_user/${ENV}_postgres_user/g" docker/compose.${ENV}.yml
sed -i "s/postgres_password/${ENV}_postgres_password/g" docker/compose.${ENV}.yml

# Create external network
docker network create \
    --driver=overlay \
    --attachable \
    traefik-${ENV} 2>/dev/null || true

# Pull and deploy
docker pull $IMAGE_TAG
export IMAGE_TAG=$IMAGE_TAG
docker stack deploy \
    --with-registry-auth \
    -c docker/compose.${ENV}.yml \
    gotravel-${ENV}

# Cleanup old configs (keep last 3)
docker config ls --format "{{.Name}}" | \
    grep "^${ENV}_env_" | \
    sort -r | \
    tail -n +4 | \
    xargs -r docker config rm 2>/dev/null || true