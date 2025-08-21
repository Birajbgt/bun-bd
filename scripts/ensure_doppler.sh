#!/usr/bin/env bash
set -euo pipefail

if ! command -v doppler &>/dev/null; then
    echo "[INFO] Doppler CLI not found. Installing..."
    curl -Ls https://cli.doppler.com/install.sh | sudo sh || { echo "[ERROR] Failed to install Doppler CLI"; exit 1; }
else
    echo "[INFO] Doppler CLI already installed."
fi