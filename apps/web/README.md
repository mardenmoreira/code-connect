# Web

The web app is a React and TypeScript application built with Vite. Its login page is composed with Atomic Design, and the authentication layout can be reused for future account flows.

The login is currently UI-only: it uses native required-field validation and does not connect to an authentication API or OAuth provider.

## Commands

Run these from the workspace root:

```powershell
pnpm dev:web
pnpm build:web
pnpm lint:web
pnpm test:web
```

The page lives in `src/pages/LoginPage.tsx`; reusable authentication components are under `src/components/`.
