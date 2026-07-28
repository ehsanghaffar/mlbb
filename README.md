# MLBB Hub

A comprehensive web application for Mobile Legends: Bang Bang players featuring hero guides, tier lists, counter picks, and strategic tools to improve your gameplay.

> **🚀 NEW:** Database integration with Prisma + SQLite! See [START_HERE.md](./START_HERE.md) for quick setup.

[![Next.js](https://img.shields.io/badge/Next.js-16.0-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-blue?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38bdf8?logo=tailwind-css)](https://tailwindcss.com/)

## ✨ Features

- **🏆 Hero Tier List**: Stay up-to-date with current meta rankings (SS, S, A, B, C tiers) with detailed hero information
- **🎯 Counter Picks**: Get intelligent hero recommendations to counter your opponent's picks
- **📊 Hero Statistics**: View detailed performance metrics including win rates and pick rates
- **🛡️ Item Builds**: Explore optimized item builds for each hero
- **🤝 Hero Synergy**: Discover which heroes work best together for team compositions
- **⚔️ Matchup Prediction**: Analyze team compositions and predict match outcomes
- **🌙 Dark Mode Support**: Built-in theme switching with next-themes
- **📱 Responsive Design**: Fully responsive layout optimized for all devices
- **🌐 Persian Language Support**: UI fully supports Persian (Farsi) language

## 🚀 Getting Started

### Prerequisites

- **Node.js** 20.x or higher
- **pnpm** (recommended) or npm/yarn

### Installation

1. **Clone the repository**

```bash
git clone <repository-url>
cd next-16
```

1. **Install dependencies**

```bash
pnpm install
# or
npm install
# or
yarn install
```

1. **Set up the database**

```bash
# Automated setup (recommended)
./scripts/setup-db.sh

# Or manual setup
pnpm prisma:generate
pnpm prisma:migrate
pnpm prisma:seed
```

See [DATABASE_SETUP.md](./DATABASE_SETUP.md) for detailed database configuration.

1. **Run the development server**

```bash
pnpm dev
# or
npm run dev
# or
yarn dev
```

1. **Open your browser**

Navigate to [http://localhost:3000](http://localhost:3000) to see the application.

## 📁 Project Structure

```text
├── prisma/
│   ├── schema.prisma          # Database schema
│   ├── seed.ts                # Database seeding
│   ├── dev.db                 # SQLite database (after setup)
│   └── README.md              # Prisma documentation
├── src/
│   ├── app/                    # Next.js app directory
│   │   ├── api/               # API routes
│   │   │   └── heroes/        # Hero-related endpoints
│   │   │       ├── route.ts  # CRUD operations
│   │   │       ├── [id]/     # Single hero operations
│   │   │       └── tier/      # Tier list data
│   │   ├── hero-tier/         # Hero tier list page
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page
│   │   └── globals.css        # Global styles
│   ├── components/            # React components
│   │   ├── ui/               # Reusable UI components (shadcn/ui)
│   │   ├── feature-cards.tsx # Feature showcase cards
│   │   ├── hero-section.tsx  # Hero banner section
│   │   ├── tier-card.tsx     # Tier display component
│   │   └── ...               # Other components
│   ├── lib/                   # Utility functions
│   │   ├── prisma.ts         # Prisma client singleton
│   │   └── utils.ts          # General utilities
│   └── types/                 # TypeScript type definitions
├── scripts/
│   └── setup-db.sh            # Database setup script
├── public/                    # Static assets
├── DATABASE_SETUP.md          # Database setup guide
└── package.json              # Dependencies and scripts
```

## 🛠️ Technology Stack

### Core Framework

- **Next.js 16.0** - React framework with App Router
- **React 19.2** - UI library
- **TypeScript 5** - Type-safe JavaScript

### Database

- **Prisma 6.18** - Next-generation ORM
- **SQLite** - Embedded database (development)

### Styling

- **Tailwind CSS 4.0** - Utility-first CSS framework
- **tw-animate-css** - Animation utilities
- **class-variance-authority** - Component variants
- **tailwind-merge** - Merge Tailwind classes

### UI Components

- **Radix UI** - Headless UI components
  - Avatar
  - Dropdown Menu
  - Slot primitives
- **Lucide React** - Icon library
- **next-themes** - Theme management

### Development Tools

- **ESLint** - Code linting
- **PostCSS** - CSS processing

## 🤝 Support

For questions or issues:

- **Email**: <ghafari.5000@gmail.com>
- **GitHub**: [@ehsanghaffar](https://github.com/ehsanghaffar)

## 👨‍💻 Author

### Ehsan Ghaffar

- Email: <ghafari.5000@gmail.com>
- GitHub: [@ehsanghaffar](https://github.com/ehsanghaffar)

## 🔗 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Mobile Legends: Bang Bang Official Site](https://m.mobilelegends.com)

##### blog

```
---
title: ""
slug: ""
excerpt: ""
author:
  name: ""
  role: ""
  image: ""
  bio: ""
date: ""
category: ""
tags:
  - "tag1"
  - "tag2"
image: ""
featured: false
published: true
---
# Title



```