# Mobile App Starter

Monorepo starter untuk mobile app & backend API menggunakan **pnpm workspace** + **Turborepo**.

## Struktur Proyek

```
mobileapp-starter/
├── apps/
│   ├── ionic/          # Aplikasi mobile Ionic + Vue 3 + Capacitor
│   └── api/            # Backend API NestJS + Swagger OpenAPI
└── packages/
    └── shared/         # Paket shared (tipe TypeScript hasil generate OpenAPI)
```

| Paket | Path | Teknologi |
| --- | --- | --- |
| `ionic` | `apps/ionic` | Ionic 8, Vue 3, Capacitor 8, Vite |
| `api` | `apps/api` | NestJS 11, Swagger, class-validator |
| `@repo/shared` | `packages/shared` | Tipe OpenAPI (openapi-typescript) |

## Prasyarat

- Node.js 20+
- pnpm 10.x
- Android Studio / Xcode (untuk menjalankan di perangkat native via Capacitor)

## Instalasi

```bash
pnpm install
```

## Menjalankan Dev Server

Menjalankan semua app secara paralel (ionic + api) lewat Turbo:

```bash
pnpm dev
```

Atau jalankan per app:

```bash
# Backend API (http://localhost:3001/api)
pnpm --filter api dev

# Aplikasi Ionic (Vite dev server)
pnpm --filter ionic dev
```

## Script yang Tersedia

| Perintah | Deskripsi |
| --- | --- |
| `pnpm dev` | Jalankan dev server semua app (Turbo) |
| `pnpm build` | Build semua app |
| `pnpm codegen` | Generate tipe OpenAPI ke `packages/shared` |

### Per App

#### `apps/ionic`

```bash
pnpm --filter ionic dev          # Vite dev server
pnpm --filter ionic build        # vue-tsc + vite build
pnpm --filter ionic lint         # ESLint
pnpm --filter ionic test:unit    # Vitest
pnpm --filter ionic test:e2e     # Cypress
```

#### `apps/api`

```bash
pnpm --filter api dev            # NestJS watch mode
pnpm --filter api test           # Jest unit test
pnpm --filter api test:e2e       # Jest e2e test
pnpm --filter api lint           # ESLint + prettier --fix
```

## Backend API (NestJS)

- Base URL: `http://localhost:3001/api`
- Semua route diawali prefix global `/api` (lihat `apps/api/src/main.ts`)
- Swagger UI: `http://localhost:3001/docs`
- OpenAPI JSON: `http://localhost:3001/docs-json`
- CORS diizinkan untuk origin `http://localhost:3000`
- Validasi otomatis via `ValidationPipe` (whitelist + forbidNonWhitelisted)

## Aplikasi Mobile (Ionic)

### Auth Service & Middleware

Auth dikelola oleh:

- `src/services/api/http.ts` — fetch wrapper yang otomatis menyisipkan header `Authorization: Bearer <token>` dan melempar `ApiError` / `UnauthorizedError`.
- `src/services/auth/auth.service.ts` — `login`, `register`, `fetchMe`, `getUser`, `isAuthenticated`, `logout`. Token disimpan di `@capacitor/preferences`.
- `src/router/guards/auth.guard.ts` — global navigation guard (middleware) untuk proteksi route.

### Endpoint Auth (asumsi backend)

| Method | Endpoint | Deskripsi |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Login, mengembalikan `access_token` |
| `POST` | `/api/auth/register` | Registrasi user baru |
| `GET` | `/api/auth/me` | Ambil data user dari token |
| `POST` | `/api/auth/logout` | Logout |

> Sesuaikan path & nama field endpoint jika backend berbeda.

### Proteksi Route

Guard membaca `meta` pada route:

```ts
{
  path: '/tabs/',
  component: TabsPage,
  meta: { requiresAuth: true },
}
```

- `requiresAuth: true` → jika belum login, redirect ke `/login?redirect=<path>`
- `guestOnly: true` → jika sudah login, redirect ke home

### Menggunakan Auth di Komponen

```ts
import { authService } from '@/services/auth/auth.service';

await authService.login({ email, password });
const user = await authService.getUser();
await authService.logout();
```

### Base URL API

Default: `http://localhost:3001/api`.

Ganti lewat environment variable `VITE_API_URL` (buat file `.env` di `apps/ionic`):

```bash
VITE_API_URL=https://api.example.com/api
```

## Generate Tipe dari OpenAPI

Setelah backend berjalan, generate tipe TypeScript dari spec Swagger:

```bash
pnpm codegen
```

Hasilnya di-generate ke `packages/shared/src/api.d.ts` oleh openapi-typescript.
