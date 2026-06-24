# Leadership Todo

A leadership-focused task management app with priorities, completion tracking, and full PostgreSQL persistence via Prisma.

## Features

- Create, update, and delete tasks
- Set task priorities: Low, Medium, High
- Mark tasks as complete/incomplete
- Filter tasks by status (All / Active / Completed)
- Data persisted in PostgreSQL via Prisma ORM
- Server Actions for all CRUD operations
- Responsive Tailwind CSS UI

## Tech Stack

- Next.js 15 (App Router)
- React 19
- TypeScript 5
- Tailwind CSS 3
- Prisma ORM
- PostgreSQL (Neon recommended)

## Local Setup

1. Clone the repo and install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in your database URL:
   ```bash
   cp .env.example .env
   # Edit .env and set DATABASE_URL
   ```

3. Push the schema and start the dev server:
   ```bash
   npm run dev
   ```
   (The build script runs `prisma generate && prisma db push` automatically.)

## Deploy on Vercel

1. Connect your GitHub repo to Vercel.
2. Add the `DATABASE_URL` environment variable in Vercel project settings (or connect a Neon database).
3. Deploy — Vercel will run `prisma generate && prisma db push && next build` automatically.
