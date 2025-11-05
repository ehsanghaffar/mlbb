#!/bin/bash

echo "🔧 Setting up Prisma database..."

# Generate Prisma Client
echo "📦 Generating Prisma Client..."
npx prisma generate

# Run migrations
echo "🔄 Running database migrations..."
npx prisma migrate dev --name init

# Seed the database
echo "🌱 Seeding database..."
npx tsx prisma/seed.ts

echo "✅ Database setup complete!"
