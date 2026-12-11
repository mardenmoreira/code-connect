# Web

The web app is a React and TypeScript application built with Vite. Its login page is composed with Atomic Design, and the authentication layout can be reused for future account flows.

The public post feed is available at `/` and `/feed`; post details are available at `/posts/:id`. Visitors can browse and search without an account, while publishing, liking and commenting require a session. The feed and post details share the same layout and post card. The login and registration forms use the NestJS API through Axios. Set `VITE_API_URL` to the API origin when it is not running at `http://localhost:3000`. The API allows the local Vite origin by default; set `WEB_ORIGIN` on the API to the deployed web app origin.

Successful login opens `/dashboard`, where the current user's profile is loaded from the API. “Lembrar-me” controls whether the access token is stored in local or session storage. Registration returns to `/login` with a confirmation message.

## Commands

Run these from the workspace root:

```powershell
pnpm dev:web
pnpm build:web
pnpm lint:web
pnpm test:web
```

The page lives in `src/pages/LoginPage.tsx`; reusable authentication components are under `src/components/`.
