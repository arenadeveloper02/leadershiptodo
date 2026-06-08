# TaskMaster

A modern task management web application with dashboard, task/user/category management, and settings — all persisted in localStorage.

## Features

- Dashboard with stats, charts, and recent tasks
- Task CRUD with search, filter, sort, bulk actions
- User management with avatar initials and task stats
- Category management with color labels
- Settings with theme toggle, export/import JSON, clear data
- Sidebar navigation with mobile drawer
- LocalStorage persistence

## Tech Stack

- Next.js ^15.3.3 (App Router)
- React ^19.0.0
- Tailwind CSS v3
- TypeScript

## Routes

- `/`
- `/dashboard`
- `/tasks`
- `/users`

## Getting Started

```bash
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — start the development server
- `npm run build` — production build (runs Prisma generate/push when configured)
- `npm run start` — run the production server locally

## Deploy

This project is intended for deployment on [Vercel](https://vercel.com). Connect the GitHub repository and deploy the `main` branch.
