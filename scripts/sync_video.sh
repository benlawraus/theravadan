#!/bin/bash
# Upload the video folder to the Cloudflare R2 bucket. Only new or changed
# files are sent. Files deleted locally are also deleted from the bucket.
#
# One-time setup:
#   brew install rclone
#   rclone config        # new remote "r2", type s3, provider Cloudflare,
#                        # access key + secret from an R2 API token,
#                        # endpoint https://<account-id>.r2.cloudflarestorage.com
#
# Usage:
#   scripts/sync_video.sh             # upload
#   scripts/sync_video.sh --dry-run   # show what would change
set -euo pipefail

SRC="$(cd "$(dirname "$0")/.." && pwd)/video"
DEST="r2:dhammapada-video"

rclone sync "$SRC" "$DEST" \
    --exclude ".DS_Store" \
    --progress \
    "$@"
