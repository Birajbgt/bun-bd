#!/bin/bash

set -e

# Get environment from argument or git branch
ENV=${1:-$(git branch --show-current)}

# Generate image tag
TIMESTAMP=$(date +%Y%m%d%H%M%S)
SHORT_SHA=${GITHUB_SHA:-$(git rev-parse HEAD | cut -c1-7)}
IMAGE_TAG="ghcr.io/gotravel-partner/gotravel-backend:${ENV}-${TIMESTAMP}-${SHORT_SHA}"

# Download environment variables
doppler secrets download --no-file --format env --config $ENV > .env

# Login to GitHub Container Registry
echo "$GITHUB_TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin

# Build Docker image
docker build \
    --tag "$IMAGE_TAG" \
    --label "org.opencontainers.image.source=https://github.com/$GITHUB_REPOSITORY" \
    --label "org.opencontainers.image.revision=$GITHUB_SHA" \
    --label "org.opencontainers.image.version=$ENV" \
    .

# Push Docker image
docker push "$IMAGE_TAG"

# Save image tag and environment
echo "$IMAGE_TAG" > .image_tag
echo "$ENV" > .env_name