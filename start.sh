#!/bin/bash

# Railway Monorepo Start Script
# This determines which service to start based on the RAILWAY_SERVICE env var

set -e

echo "Starting Welnaceuticals services..."

# If RAILWAY_SERVICE is set, start that specific service
if [ ! -z "$RAILWAY_SERVICE" ]; then
  case "$RAILWAY_SERVICE" in
    "backend")
      echo "Starting backend service..."
      cd backend
      npm install
      npx prisma generate
      npm start
      ;;
    "frontend")
      echo "Starting frontend service..."
      cd frontend
      npm install
      npm start
      ;;
    *)
      echo "Unknown service: $RAILWAY_SERVICE"
      exit 1
      ;;
  esac
else
  # Default: start backend
  echo "No RAILWAY_SERVICE specified, starting backend..."
  cd backend
  npm install
  npx prisma generate
  npm start
fi
