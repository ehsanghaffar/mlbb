# AGENTS.md - MLBB Hub Development Guide

This guide helps agentic coding agents understand the MLBB Hub codebase structure, conventions, and development workflow.

## Project Overview

MLBB Hub is a Next.js 16 application for Mobile Legends: Bang Bang players, featuring:
- Hero guides and statistics
- Build recommendations
- Real-time game data integration
- Persian/Farsi localization support (RTL)
- Modern gaming UI with Tailwind CSS

## Technology Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4 with custom gaming theme
- **Database**: PostgreSQL with Prisma ORM
- **UI Components**: Radix UI primitives + shadcn/ui
- **State Management**: React hooks, Server Actions
- **Testing**: Jest with jsdom
- **Package Manager**: pnpm
- **Cache**: Redis for API data caching

## Development Commands

### Core Commands
```bash
# Development server with inspector
pnpm dev

# Production build
pnpm build

# Start production server
pnpm start

# Linting
pnpm lint

# Type checking
npx tsc --noEmit
```

### Testing Commands
```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage

# Run single test file
pnpm test path/to/test.test.tsx
```

### Database Commands
```bash
# Generate Prisma client
pnpm prisma:generate

# Run database migrations
pnpm prisma:migrate

# View database in Studio
pnpm prisma:studio

# Seed database
pnpm prisma:seed

# Reset database
pnpm prisma:reset
```

### Deployment
```bash
# Full deployment build
pnpm build:deploy
```

## Code Style Guidelines

### File Organization
```
src/
├── app/                 # Next.js App Router pages
├── components/          # React components
│   ├── ui/             # Reusable UI components (shadcn/ui)
│   ├── hero/           # Hero-specific components
│   ├── home/           # Homepage components
│   └── hero-tier/      # Hero tier components
├── lib/                # Utilities and helpers
│   ├── actions/        # Server Actions
│   └── auth.ts         # Authentication config
├── hooks/              # Custom React hooks
├── types/              # TypeScript type definitions
└── styles/             # Global styles
```

### Import Conventions
```typescript
// External libraries first
import React from "react"
import { NextRequest } from "next/server"
import { clsx, type ClassValue } from "clsx"

// Internal imports with @ alias
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Hero } from "@/types/index"
```

### Component Patterns

#### Component Structure
```typescript
"use client" // Only if needed

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"

interface ComponentProps {
  title: string
  onSubmit: (data: any) => void
}

export function Component({ title, onSubmit }: ComponentProps) {
  const [state, setState] = useState()

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">{title}</h2>
      <Button onClick={() => onSubmit(state)}>Submit</Button>
    </div>
  )
}
```

#### Server Actions Pattern
```typescript
"use server"

import { redis } from "@/lib/redis"
import { z } from "zod"

const schema = z.object({
  data: z.string(),
})

export async function serverAction(input: unknown) {
  const parsed = schema.parse(input)
  
  // Business logic here
  return { success: true, data: parsed }
}
```

### TypeScript Guidelines

#### Type Definitions
- Define interfaces in `/src/types/`
- Use `interface` for object shapes, `type` for unions/primitives
- Export types explicitly

```typescript
// src/types/hero.ts
export interface Hero {
  id: number
  hero_name: string
  role: string[]
  tier: string
}

export type HeroStatus = "active" | "inactive"
```

#### Server Actions Types
```typescript
export type ActionResult<T = any> = {
  success: boolean
  data?: T
  error?: string
}
```

### Styling Conventions

#### Tailwind CSS Patterns
```typescript
import { cn } from "@/lib/utils"

// Use cn() for conditional classes
const className = cn(
  "base-classes",
  isActive && "active-classes",
  variant === "primary" && "primary-classes"
)
```

#### CSS Variables
- Use design tokens from `globals.css`
- Access via Tailwind: `bg-background`, `text-foreground`
- Custom gaming theme with cyan/purple accents

#### RTL Support
- Persian language support (dir="rtl")
- Use RTL utilities from `/src/lib/utils.ts`
- `isRTL()`, `toPersianNumber()`, `formatPersianDate()`

### Error Handling

#### API Routes
```typescript
export async function GET() {
  try {
    const data = await fetchData()
    return Response.json(data)
  } catch (error) {
    console.error("API Error:", error)
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
```

#### Components
```typescript
export function Component() {
  const { data, error, loading } = useFetch()

  if (loading) return <LoadingSkeleton />
  if (error) return <ErrorMessage error={error} />
  if (!data) return <EmptyState />

  return <div>{/* content */}</div>
}
```

### Testing Patterns

#### Component Tests
```typescript
import { render, screen } from "@testing-library/react"
import { Button } from "@/components/ui/button"

describe("Button", () => {
  it("renders with text", () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole("button")).toBeInTheDocument()
  })
})
```

#### Mock Next.js Modules
```typescript
jest.mock('next/navigation', () => ({
  useRouter() {
    return { push: jest.fn(), replace: jest.fn() }
  },
  usePathname() { return '/' },
}))
```

## Database & Prisma

### Schema Conventions
- PostgreSQL with custom Prisma client output
- Models: Hero, Statistic, Relation, Skill
- Use JSON fields for arrays (role, lane, speciality)
- Follow naming conventions: snake_case for DB fields

### Client Usage
```typescript
import { prisma } from "@/lib/prisma"

export async function getHero(id: number) {
  return prisma.hero.findUnique({
    where: { id },
    include: {
      statistics: true,
      skills: true
    }
  })
}
```

## API Integration

### External API Pattern
- Redis caching with TTL
- Server Actions with fetchWithRedisCache
- Error handling and fallbacks
- Environment variables for secrets

### MLBB.io Integration
```typescript
export const fetchMLBBHomeData = async (): Promise<MLBBHomeData> => {
  return fetchWithRedisCache(
    "mlbb:home",
    TTL_HOME_SECONDS,
    async () => {
      const response = await fetch(`${MLBB_IO_API}dashboard/data`, {
        headers,
        cache: "no-store",
      })
      // ... error handling
    }
  )
}
```

## Performance Guidelines

- Use Next.js Image optimization
- Implement proper loading states
- Cache API responses with Redis
- Use React.memo for expensive components
- Leverage Next.js built-in optimizations

## Security Notes

- Never commit secrets or API keys
- Use environment variables for sensitive data
- Validate all inputs with Zod schemas
- Implement proper authentication with NextAuth

## Deployment

- Vercel deployment recommended
- Use `build:deploy` for production builds
- Ensure Prisma client is generated
- Redis connection required for caching