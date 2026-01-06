# UI Design Tokens — MLBB Hub

This document describes the design tokens used throughout MLBB Hub, how they're defined in `src/app/globals.css`, and recommended usage patterns with Tailwind CSS v4, Radix primitives, and shadcn/ui components.

Purpose

- Centralize color, radius, spacing, typography, and shadow tokens.
- Provide mobile-first and RTL-safe patterns.
- Practical examples for using tokens with Tailwind v4 (CSS variables + `@theme` / `@utility`).

Important notes

- This project uses Tailwind v4 and a token-first approach where CSS variables are the single source of truth (see `src/app/globals.css`).
- Tailwind v4 does not require a `tailwind.config.ts`; instead, we can use `@theme` and `@utility` in CSS, and rely on `@tailwindcss/postcss` to generate utilities.
- Prefer to keep tokens in `globals.css` and reference them via `var(--token-name)` in Tailwind utility contexts (e.g., `bg-[var(--background)]`), or via `@theme` if you need to create reusable utilities.

---

## Token categories (source of truth: `src/app/globals.css`)

These are the main tokens currently defined in `globals.css` and the recommended ways to use them.

### Colors

- Semantic tokens (use these in components):
  - --background: main app background (dark-first): use for page background
  - --foreground: default text color on top of background
  - --card: surface background for cards
  - --card-foreground: text color on cards
  - --popover: popover / surface color
  - --popover-foreground: text color in popovers
  - --primary: main accent color (Cyan / primary)
  - --primary-foreground: text color on primary background
  - --secondary: secondary darker background
  - --muted: muted surface (for borders / subtle backgrounds)
  - --accent: alternate accent (purple)
  - --destructive-foreground: text color for destructive actions
  - --border: default border color
  - --input: forms background
  - --ring: focus ring color

Use-case / Implementation examples:

- Page background: `className="bg-[var(--background)] text-[var(--foreground)]"`
- Card: `className="bg-[var(--card)] text-[var(--card-foreground)] shadow-soft rounded-lg p-4"`
- Primary button: `className="bg-[var(--primary)] text-[var(--primary-foreground)] hover:brightness-105"`

### Radii

- --radius / --radius-sm / --radius-md / --radius-lg / --radius-xl

Use-case:

- Standard radius: `rounded-[var(--radius-md)]` or use CSS var in a custom utility like `rounded-md` in Tailwind.
- Buttons and inputs should use `--radius-md` or `--radius-lg` depending on the design (buttons: `rounded-lg`, inputs: `rounded-md`).

### Spacing & Sizing

- Prefer using Tailwind spacing utilities (e.g., `p-4`, `px-6`) for horizontal/vertical spacing.
- Keep spacing consistent: use `space-y-1 / space-y-2 / space-y-4` for vertical rhythm.
- For component-specific spacing such as `card` padding, prefer using `p-4` for mobile and `p-6` on `md` / `lg`.

### Shadows & Glass Effects

- Use `shadow-soft`, `shadow-soft-lg`, `shadow-soft-xl` for consistent shadows.
- For glassmorphism: use `glass-bg`, `backdrop-blur-sm`, and `--glass-border` for subtle contrast.
- Example: `className="bg-[var(--card)]/80 backdrop-blur-sm border border-[var(--glass-border)] shadow-soft rounded-lg"`

### Progress, badge & chips

- Use `--color-*` palette for gamified colors, `--ally-team`, `--enemy-team`, `--gradient-*`.
- Example: `className="bg-[var(--ally-team)] text-white"`

### Typographic tokens

- The project uses the Vazirmatn font for Persian: `Vazirmatn` imported in `src/app/layout.tsx`.
- Provide a baseline font-size and typographic scale, e.g. `text-base` for paragraphs, `text-sm` for secondary text.
- For Persian (RTL) text, set `dir="rtl"` on the root and on specific inputs that are RTL.

---

## Mobile-first approach & responsive rules

- Start with mobile (`sm`) styles and scale up using `md`, `lg`, `xl` breakpoints.
- Common pattern:
  - `grid grid-cols-1 gap-4` for base.
  - `md:grid-cols-2` to split on medium screens.
- Keep tap-targets minimum of 44x44 px for touch targets (use `h-11 w-full` for `button` mobile variant).
- Prefer `list` or stacked `card` view for table-like data on small screens and use `overflow-x-auto` or `Table` on larger screens.

### Mobile Navigation Patterns

- Use a right/left sliding `Sheet` for navigation on mobile devices to match RTL/LTR. Use `Dialog` or `Sheet` (Radix-based) primitives with a Menu button in the header to open it.
- The bottom navigation (floating bar) should only appear on small screens and should be compact with icon-only `Button`s to save space; prefer minimal shadows and a glass background for subtle floating effect.
- Prefer `w-72` / `w-80` for the sheet width to avoid full-screen cover on mobile and ensure the sheet is accessible by keyboard and touch.


---

## RTL best practices

- `dir="rtl"` is set on `<html>` in `src/app/layout.tsx`; use `text-right` carefully, but `dir` usually handles flow.
- When flipping icons or directional actions, either use symmetric icons (like center-aligned) or use `transform scaleX(-1)` for mirrored icons where appropriate. Create a `mirrored` CSS utility if needed.
- For any LTR-only code blocks or components, ensure `dir` attr is set correctly or use `lang` in the `html` tag.

---

## How to reference tokens in Tailwind v4

Tailwind v4 supports CSS variables and `@theme`/`@utility` directives in PostCSS. Examples:

- Direct usage in classes (mobile-first):

```jsx
<div className="bg-[var(--background)] text-[var(--foreground)]">Page background</div>
<button className="h-11 rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--primary-foreground)] px-4 py-2">Primary</button>
```

- Use `@theme` in `globals.css` to create utilities (Tailwind v4 style):

```css
/* Example: define a utility to use the primary color in a more semantic way */
@utility .btn-primary {
  background-color: var(--primary);
  color: var(--primary-foreground);
  border-radius: var(--radius-md);
  padding: .625rem 1rem; /* p-2.5 px-4 (mobile) */
}

/* Then use it in your JSX */
<button className="btn-primary">Primary</button>
```

Note: A `tailwind.config.ts` file is optional in v4; you may keep tokens in `globals.css` as the single source of truth. If you choose to add `tailwind.config.ts` for `content` globs or safelists, do so carefully and document it in the repo's README.

---

## Component recommendations (mapped to existing files)

- Buttons (`src/components/ui/button.tsx`):

  - Add `asChild` variants and standardize the `customprimary` and `customsecondary` to use `--radius-lg` and `--primary` tokens.
  - Default size uses `h-11` (44px) for improved mobile tap targets; `sm` uses `h-9` and `lg` uses `h-12`.
  - Use `w-full sm:w-auto` for mobile-friendly `customprimary`.

- Cards (`src/components/ui/card.tsx`):

  - Use `bg-[var(--card)]` and `text-[var(--card-foreground)]` consistently.
  - Use `rounded-[var(--radius-lg)]` and `shadow-soft`.
  - Use a responsive `p-4` on mobile, `p-6` on `md` and above.

- Inputs & Selects (`src/components/ui/input.tsx`, `select.tsx`):

  - Default to `h-11` (44px) for touch targets and `rounded-[var(--radius-md)]` for inputs.
  - Use `bg-[var(--input)]` for input backgrounds.

- Table (`src/components/ui/table.tsx`):

  - Use stacked `Card` layout for small screens and `table` for larger screens. Add a `data-variant="stacked"` or use container queries if you want more precise behavior.

- Toasts (`src/components/ui/sonner.tsx`):

  - Use Sonner's placement and theming options.
  - Respect `prefers-reduced-motion`.

- Avatar / Item / Badge:
  - Use `Avatar` and `Badge` with `--card` and `--card-foreground` as appropriate.
  - Maintain consistent image sizing (e.g., `size-14` for avatar in lists and `size-24` for hero header).

---

## Motion & Interaction guidance

- Use Framer Motion for meaningful motion patterns only (page transitions, modal/drawer transitions, micro-interaction on CTA press).
- Always respect `prefers-reduced-motion` and allow toggling off motion via `MotionConfig`.
- Use `LazyMotion` to keep the bundle small and only load motion bundles where needed for specific interactions.

Example (Hero entry animation):

```tsx
import { motion } from "framer-motion";

<motion.div
  initial={{ opacity: 0, y: 10 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.45 }}
>
  <Card>Hero content</Card>
</motion.div>;
```

---

## Accessibility & testing

- All interactive elements must have a minimum `44x44` tap target on mobile.
- Use `aria-*` attributes for `Button` and menu items, and ensure keyboard focus states are visible.
- Test with `Lighthouse`, `axe`, and a screen-reader (NVDA / VoiceOver) for best results.
- Run cross-browser checks for iOS Safari, Chrome, Firefox, and Android browsers.

---

## Where to add & how to maintain

- Add new tokens to `src/app/globals.css` and update this `docs/UI_DESIGN_TOKENS.md`.
- If you need to add Tailwind v4 specific utilities, prefer `@theme` and `@utility` in `globals.css` and keep a minimal `tailwind.config.ts` only for `content` globs and plugin configuration if needed.

---

## Quick migration checklist (component-level updates)

1. Button: `h-11`, `rounded-[var(--radius-lg)]`, `bg-[var(--primary)]`, `text-[var(--primary-foreground)]`.
2. Card: `bg-[var(--card)]/80`, `text-[var(--card-foreground)]`, `rounded-[var(--radius-lg)]`, `shadow-soft`.
3. Table lists: Add stacked `Card` view for mobile: `grid grid-cols-1 gap-3 md:grid-cols-2` or `table` for larger screens.
4. Header: Use `Sheet` for mobile navigation and `Search` modal for small screens.

---

## Reference Docs

- Tailwind v4: Tailwind docs and upgrade notes (see Tailwind v4 release and container query docs)
- Radix Primitives: https://www.radix-ui.com/docs/primitives
- Framer Motion: https://www.framer.com/motion/
- Lucide React: https://lucide.dev/guide/packages/lucide-react
- next-themes: https://github.com/pacocoursey/next-themes
- Sonner: https://github.com/emilkowalski/sonner

---

If you'd like, I can now implement a starter PR for any of these one-off changes (e.g., a `Button` variant update, or a `Header` mobile `Sheet`). Which small change would you like me to start with next?
