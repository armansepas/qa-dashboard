#!/bin/sh

# Exit on error
set -e

echo "🚀 Running migrations..." 
# Using global drizzle-kit
# We use the DATABASE_URL from environment
drizzle-kit migrate --config=drizzle.config.ts || echo "Migration failed, but continuing..."

echo "🏁 Starting the application..."
node server.js
