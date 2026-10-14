# Project Structure Analysis

## Monorepo Layout
```
.
├── apps
│   └── web
│       ├── components.json
│       ├── content
│       ├── coverage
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
├── compose.yml
├── docs
│   └── analysis
│       ├── ai-recommendations.md
│       ├── dependencies-analysis.md
│       ├── patterns-analysis.md
│       ├── structure-analysis.md
│       └── typescript-analysis.md
├── package.json
├── packages
│   ├── api-client
│   │   ├── coverage
│   │   ├── eslint.config.mjs
│   │   ├── jest.config.cjs
│   │   ├── jest.integration.config.cjs
│   │   ├── package.json
│   │   ├── src
│   │   ├── tests
│   │   ├── tsconfig.json
│   │   └── turbo.json
│   ├── db
│   │   ├── coverage
│   │   ├── eslint.config.mjs
│   │   ├── generated
│   │   ├── jest.config.cjs
│   │   ├── jest.integration.config.cjs
│   │   ├── package.json
│   │   ├── prisma
│   │   ├── prisma.config.ts
│   │   ├── src
│   │   ├── tests
│   │   └── tsconfig.json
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
│   ├── typescript-config
│   │   ├── base.json
│   │   ├── nextjs.json
│   │   └── package.json
│   └── ui
│       ├── eslint.config.mjs
│       ├── package.json
│       ├── postcss.config.mjs
│       ├── src
│       ├── tsconfig.json
│       ├── tsconfig.lint.json
│       └── tsconfig.tsbuildinfo
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── scripts
│   ├── ai-analysis.sh
│   ├── debug-helper.sh
│   ├── run-integration-tests.mjs
│   ├── run-preview-smoke.mjs
│   ├── verify-boundaries.mjs
│   └── verify-boundaries.test.mjs
└── turbo.json

28 directories, 56 files
```
