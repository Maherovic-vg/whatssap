#!/bin/bash
echo "Resetting database..."
npx prisma db push --force-reset
echo "Regenerating Prisma client..."
npx prisma generate
echo "Database reset complete. Please restart your Next.js development server to clear the cache."
