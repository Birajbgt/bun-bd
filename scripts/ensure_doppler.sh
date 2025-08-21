#!/usr/bin/env bash
set -euo pipefail

if ! command -v doppler &> /dev/null; then
    echo "[INFO] Doppler CLI not found. Installing..."
    curl -Ls https://cli.doppler.com/install.sh | sudo sh
else
    echo "[INFO] Doppler CLI already installed."
fi
