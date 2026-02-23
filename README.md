# GitHub Explorer

A React + TypeScript app that explores GitHub users, repositories, and issues using the public GitHub API.

## Features

- **Search page**: Search GitHub users with debounced input (400ms)
- **User page**: View user profile and paginated repositories list
- **Repo page**: View repo details and paginated open issues
- **Pagination**: Repos and issues support pagination
- **Caching**: React Query for API response caching
- **Skeleton loading**: Loading placeholders during fetch
- **Error handling**: Rate limits, not found, and retry support
- **URL sync**: Search query in URL (`?q=...`) — back/forward works
- **Favorites**: Save repos to localStorage (bonus)

## Tech Stack

- React 18 + TypeScript
- React Router 6
- TanStack React Query (caching)
- Vite

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
npm run preview
```
