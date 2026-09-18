# Project Structure Analysis

## Monorepo Layout
```
.
├── apps
│   └── web
│       ├── components.json
│       ├── content
│       ├── css.d.ts
│       ├── eslint.config.mjs
│       ├── jest.config.js
│       ├── jest.setup.js
│       ├── next-env.d.ts
│       ├── next.config.ts
│       ├── package.json
│       ├── postcss.config.mjs
│       ├── public
│       ├── src
│       ├── tests
│       ├── tsconfig.json
│       ├── tsconfig.tsbuildinfo
│       └── vercel.json
├── docs
│   ├── analysis
│   │   ├── structure-analysis.md
│   │   └── typescript-analysis.md
│   ├── BLOG_CONTENT_GUIDE.md
│   ├── BLOG_SYSTEM_REPORT.md
│   ├── CACHING_STRATEGY.md
│   ├── DATABASE_CONFIGURATION_CHANGELOG.md
│   └── plans
│       └── MARKDOWN-BLOG-SYSTEM.md
├── package.json
├── packages
│   ├── config
│   │   └── src
│   ├── db
│   │   ├── eslint.config.mjs
│   │   ├── generated
│   │   ├── package.json
│   │   ├── prisma
│   │   ├── prisma.config.ts
│   │   ├── src
│   │   ├── tsconfig.json
│   │   └── tsconfig.tsbuildinfo
│   ├── eslint-config
│   │   ├── base.mjs
│   │   ├── next.mjs
│   │   └── package.json
│   ├── shared
│   │   ├── eslint.config.mjs
│   │   ├── package.json
│   │   ├── src
│   │   ├── tsconfig.json
│   │   └── tsconfig.tsbuildinfo
│   ├── tailwind-config
│   │   ├── globals.css
│   │   └── package.json
│   ├── typescript-config
│   │   ├── base.json
│   │   ├── nextjs.json
│   │   └── package.json
│   └── ui
│       ├── eslint.config.mjs
│       ├── package.json
│       ├── src
│       ├── tsconfig.json
│       └── tsconfig.tsbuildinfo
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── scripts
│   ├── ai-analysis.sh
│   └── debug-helper.sh
└── turbo.json

25 directories, 46 files
```
