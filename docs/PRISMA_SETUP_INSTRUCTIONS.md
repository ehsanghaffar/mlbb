# Prisma Setup Instructions

## ⚠️ Important: Complete These Steps Before Running the Application

Prisma has been successfully configured in your project, but you need to complete the setup by running a few commands.

## Step-by-Step Setup

### 1. Install tsx (required for seeding)

\`\`\`bash
pnpm add -D tsx
\`\`\`

### 2. Generate Prisma Client

This creates the TypeScript types and Prisma Client:

\`\`\`bash
pnpm prisma:generate
\`\`\`

Or directly:

\`\`\`bash
npx prisma generate
\`\`\`

### 3. Verify Migration

The database and tables have already been created. You can verify by checking:

\`\`\`bash
ls -la prisma/dev.db
\`\`\`

### 4. Seed the Database

Populate the database with initial hero data:

\`\`\`bash
pnpm prisma:seed
\`\`\`

Or directly:

\`\`\`bash
npx tsx prisma/seed.ts
\`\`\`

### 5. Verify Setup

Check if everything is working:

\`\`\`bash
# Open Prisma Studio to view the data
pnpm prisma:studio

# Or start your development server
pnpm dev
\`\`\`

## Quick Commands Reference

\`\`\`bash
# Generate Prisma Client
pnpm prisma:generate

# Run migrations
pnpm prisma:migrate

# Seed database
pnpm prisma:seed

# Open Prisma Studio (GUI)
pnpm prisma:studio
\`\`\`

## Verification Checklist

- [ ] `tsx` is installed as a dev dependency
- [ ] Prisma Client is generated (no TypeScript errors in `src/lib/prisma.ts`)
- [ ] Database is seeded (check with Prisma Studio)
- [ ] API endpoints work (test `/api/heroes/tier`)

## Troubleshooting

### Error: "Module '@prisma/client' has no exported member 'PrismaClient'"

**Solution:** Run `pnpm prisma:generate`

### Error: "Command 'tsx' not found"

**Solution:** Run `pnpm add -D tsx`

### Error: "Can't reach database server"

**Solution:** Check that `prisma/dev.db` file exists. If not, run `pnpm prisma:migrate`

### Reset Everything

If you encounter issues, you can reset the database:

\`\`\`bash
# ⚠️ This will delete all data!
npx prisma migrate reset

# Then seed again
pnpm prisma:seed
\`\`\`

## What Has Been Set Up

✅ **Prisma Schema** (`prisma/schema.prisma`)
- Hero model defined
- SQLite as database provider

✅ **Database Migration** (`prisma/migrations/`)
- Initial migration created
- Database file created (`prisma/dev.db`)

✅ **Prisma Client Singleton** (`src/lib/prisma.ts`)
- Optimized for Next.js
- Prevents multiple instances in development

✅ **Seed Script** (`prisma/seed.ts`)
- Populated with 13 heroes
- All tier levels included (SS, S, A)

✅ **API Routes Updated**
- `/api/heroes` - Full CRUD operations
- `/api/heroes/[id]` - Single hero operations
- `/api/heroes/tier` - Backward compatible tier list

✅ **Documentation**
- `DATABASE_SETUP.md` - Comprehensive database guide
- `prisma/README.md` - Prisma-specific documentation
- `.env.example` - Environment variable template

## Next Steps

1. Complete the setup steps above
2. Test the API endpoints
3. Start building your application!

For detailed information, see:
- [DATABASE_SETUP.md](./DATABASE_SETUP.md)
- [prisma/README.md](./prisma/README.md)
