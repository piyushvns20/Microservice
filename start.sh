#!/bin/bash
trap 'kill %1; kill %2; kill %3' SIGINT

echo "Starting Gateway..."
node gateway/index.js &

echo "Starting Auth Service..."
node auth-service/index.js &

echo "Starting Form Service..."
node form-service/index.js &

echo "All services started. Press Ctrl+C to stop."
wait
