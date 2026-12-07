#!/usr/bin/env bash
set -euo pipefail

if [ "${EVENT_NAME}" = "workflow_dispatch" ]; then
  version="${INPUT_VERSION}"
else
  version="${GITHUB_REF_NAME#v}"
fi

case "$version" in
  '' | v*)
    echo "Refusing version '${version}'"
    exit 1
    ;;
esac

echo "ORCA_LOCAL_BUILD_VERSION=${version}" >> "$GITHUB_ENV"
echo "RELEASE_TAG=v${version}" >> "$GITHUB_ENV"
