#!/bin/bash
set -e

API_URL=$1
API_LIB_NAME=$2
CLIENT_TYPE=$3

pushd "$(dirname "$0")" > /dev/null

if ! curl -s "$API_URL" > /dev/null; then
  echo "ERROR: Can't access $API_URL to generate types for $API_LIB_NAME."
  echo "Make sure the backend is running (docker compose up api)."
  exit 1
fi

echo "Fetching OpenAPI spec from $API_URL..."
curl -s "$API_URL" > ../src/app/"$API_LIB_NAME"/openapi-spec.json

echo "Generating code..."
rm -rf ../src/app/"$API_LIB_NAME"/src
npx openapi \
  --input ../src/app/"$API_LIB_NAME"/openapi-spec.json \
  --output ../src/app/"$API_LIB_NAME"/src \
  --client "$CLIENT_TYPE"

echo "Done. Types generated at src/app/$API_LIB_NAME/src/"

popd > /dev/null
