# 🚀 Quick Start Guide

## Complete Setup in 3 Steps

### 1️⃣ Install tsx
\`\`\`bash
pnpm add -D tsx
\`\`\`

### 2️⃣ Generate Prisma Client
\`\`\`bash
pnpm prisma:generate
\`\`\`

### 3️⃣ Seed Database
\`\`\`bash
pnpm prisma:seed
\`\`\`

## Verify Setup

### Check with Prisma Studio
\`\`\`bash
pnpm prisma:studio
\`\`\`
Opens at: http://localhost:5555

### Or Start Development Server
\`\`\`bash
pnpm dev
\`\`\`
Visit: http://localhost:3000/api/heroes/tier

## Common Commands

| Command | Description |
|---------|-------------|
| `pnpm prisma:generate` | Generate Prisma Client |
| `pnpm prisma:migrate` | Run database migrations |
| `pnpm prisma:studio` | Open Prisma Studio (GUI) |
| `pnpm prisma:seed` | Seed database with data |
| `pnpm dev` | Start development server |

## Troubleshooting

**Error: "PrismaClient not found"**
→ Run `pnpm prisma:generate`

**Error: "tsx not found"**
→ Run `pnpm add -D tsx`

**Database empty**
→ Run `pnpm prisma:seed`

## 📚 Full Documentation

- **Step-by-step:** [PRISMA_SETUP_INSTRUCTIONS.md](./PRISMA_SETUP_INSTRUCTIONS.md)
- **Complete guide:** [DATABASE_SETUP.md](./DATABASE_SETUP.md)
- **Implementation details:** [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)

## Need Help?

Check the [PRISMA_SETUP_INSTRUCTIONS.md](./PRISMA_SETUP_INSTRUCTIONS.md) file for detailed troubleshooting.
