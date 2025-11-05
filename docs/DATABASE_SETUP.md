# Database Setup Guide

## Overview

This project now uses **Prisma ORM** with **SQLite** for data persistence. All hero data is stored in a local SQLite database.

## Quick Setup

### Option 1: Automated Setup (Recommended)

Run the setup script:

\`\`\`bash
./scripts/setup-db.sh
\`\`\`

This will:

1. Generate the Prisma Client
2. Create the database and run migrations
3. Seed the database with initial hero data

### Option 2: Manual Setup

Follow these steps:

#### 1. Install Dependencies

If not already installed:

\`\`\`bash
pnpm install
\`\`\`

#### 2. Generate Prisma Client

\`\`\`bash
pnpm prisma:generate
# or
npx prisma generate
\`\`\`

#### 3. Run Database Migrations

\`\`\`bash
pnpm prisma:migrate
# or
npx prisma migrate dev --name init
\`\`\`

#### 4. Seed the Database

\`\`\`bash
pnpm install -D tsx
pnpm prisma:seed
# or
npx tsx prisma/seed.ts
\`\`\`

## Project Structure

\`\`\`
├── prisma/
│   ├── schema.prisma      # Database schema definition
│   ├── seed.ts            # Database seeding script
│   ├── dev.db             # SQLite database file (created after migration)
│   └── README.md          # Detailed Prisma documentation
├── src/
│   ├── lib/
│   │   └── prisma.ts      # Prisma client singleton
│   └── app/
│       └── api/
│           └── heroes/
│               ├── route.ts           # GET all heroes, POST new hero
│               ├── [id]/route.ts      # GET, PUT, DELETE by ID
│               └── tier/route.ts      # GET heroes sorted by tier
└── scripts/
    └── setup-db.sh        # Automated setup script
\`\`\`

## Database Schema

### Hero Model

\`\`\`prisma
model Hero {
  id            Int      @id @default(autoincrement())
  heroId        Int      @unique
  heroName      String
  imgSrc        String
  role          String   // JSON array stored as string
  lane          String   // JSON array stored as string
  speciality    String   // JSON array stored as string
  tier          String
  previousTier  String
  score         Float
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}
\`\`\`

## API Endpoints

### GET /api/heroes
Get all heroes with optional filtering

**Query Parameters:**
- `tier` - Filter by tier (e.g., SS, S, A)
- `role` - Filter by role (e.g., Assassin, Tank)
- `lane` - Filter by lane (e.g., Jungle, Exp Lane)

**Example:**
\`\`\`bash
curl http://localhost:3000/api/heroes?tier=SS&role=Assassin
\`\`\`

### GET /api/heroes/[id]
Get a single hero by hero_id

**Example:**
\`\`\`bash
curl http://localhost:3000/api/heroes/55
\`\`\`

### POST /api/heroes
Create a new hero

**Request Body:**
\`\`\`json
{
  "hero_id": 999,
  "hero_name": "New Hero",
  "img_src": "https://example.com/hero.png",
  "role": ["Fighter"],
  "lane": ["Exp Lane"],
  "speciality": ["Damage"],
  "tier": "S",
  "previous_tier": "A",
  "score": 850.5
}
\`\`\`

### PUT /api/heroes/[id]
Update an existing hero

**Request Body (all fields optional):**
\`\`\`json
{
  "tier": "SS",
  "score": 950.5,
  "previous_tier": "S"
}
\`\`\`

### DELETE /api/heroes/[id]
Delete a hero

**Example:**
\`\`\`bash
curl -X DELETE http://localhost:3000/api/heroes/999
\`\`\`

### GET /api/heroes/tier
Get all heroes sorted by tier and score (backward compatible endpoint)

**Example:**
\`\`\`bash
curl http://localhost:3000/api/heroes/tier
\`\`\`

## Development Tools

### Prisma Studio

View and edit your database visually:

\`\`\`bash
pnpm prisma:studio
# or
npx prisma studio
\`\`\`

Opens at: `http://localhost:5555`

### Reset Database

⚠️ **Warning: This will delete all data!**

\`\`\`bash
npx prisma migrate reset
\`\`\`

### Create New Migration

After modifying `prisma/schema.prisma`:

\`\`\`bash
npx prisma migrate dev --name your_migration_name
\`\`\`

## Environment Variables

The `.env` file contains:

\`\`\`env
DATABASE_URL="file:./dev.db"
\`\`\`

This points to the SQLite database file in the `prisma` directory.

## Troubleshooting

### "PrismaClient not generated" error

Run:
\`\`\`bash
pnpm prisma:generate
\`\`\`

### Migration errors

Reset and recreate the database:
\`\`\`bash
npx prisma migrate reset
\`\`\`

### Database locked error

Make sure no other process (like Prisma Studio) is accessing the database.

### Seed script not running

Install tsx as a dev dependency:
\`\`\`bash
pnpm install -D tsx
\`\`\`

## Migration from Hardcoded Data

The previous API implementation used hardcoded hero data. This has been replaced with:

1. **Database storage**: All hero data is now in SQLite
2. **CRUD operations**: Full create, read, update, delete support
3. **Filtering**: Query heroes by tier, role, or lane
4. **Backward compatibility**: The `/api/heroes/tier` endpoint maintains the same response format

## Production Considerations

For production deployment:

1. **Use a production database** (PostgreSQL, MySQL, etc.)
2. **Update `schema.prisma`** datasource provider
3. **Set `DATABASE_URL`** environment variable
4. **Run migrations** in production
5. **Consider connection pooling** for serverless environments

### Example PostgreSQL Configuration

\`\`\`prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
\`\`\`

\`\`\`env
DATABASE_URL="postgresql://user:password@host:5432/database?schema=public"
\`\`\`

## Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [Prisma with Next.js](https://www.prisma.io/nextjs)
- [SQLite Documentation](https://www.sqlite.org/docs.html)

## Support

For issues or questions:
1. Check the `prisma/README.md` file
2. Review Prisma documentation
3. Check the console for error messages
