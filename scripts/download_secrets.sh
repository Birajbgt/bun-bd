#!/bin/bash
set -e

ENVIRONMENT=$1

if [ -z "$ENVIRONMENT" ]; then
    echo "[ERROR] Environment not provided"
    exit 1
fi

if [ -z "$DOPPLER_TOKEN" ]; then
    echo "[ERROR] DOPPLER_TOKEN not provided"
    exit 1
fi

echo "[INFO] Downloading environment secrets for $ENVIRONMENT"
doppler secrets download --no-file --format env --config "$ENVIRONMENT" | sed 's/^"\(.*\)"$/\1/; s/^\(.*\)\"$/\1/g; s/\"//g' > docker/.env

if [ $? -eq 0 ]; then
    echo "[INFO] Environment secrets saved to docker/.env"
else
    echo "[ERROR] Failed to download environment secrets"
    exit 1
fi
