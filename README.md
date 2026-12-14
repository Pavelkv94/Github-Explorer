# GitHub Explorer

A small React app for browsing GitHub: search users, open a profile and page through their public repositories.

## Features

- User search via the GitHub search API, 15 results per page.
- User profile with avatar (tilt effect), followers, location and bio.
- Paginated list of public repositories with language, fork flag and last update.
- Readable errors for rate limits, unknown users and network problems.

## Stack

React 18, TypeScript, Vite, TanStack Query, react-parallax-tilt, CSS modules, Vitest.

## Getting started

```bash
yarn install
yarn dev        # http://localhost:5173
```

| Script | What it does |
|---|---|
| `yarn dev` | start the dev server |
| `yarn build` | type-check (`tsc -b`) and build into `dist/` |
| `yarn preview` | serve the production build |
| `yarn lint` | ESLint |
| `yarn test` | Vitest unit tests |

CI runs lint, tests and the build on every pull request.

## How it talks to GitHub

All requests go through `src/api/github.ts`:

| Function | Endpoint |
|---|---|
| `searchUsers(query, page)` | `GET /search/users?q=…&per_page=15&page=…` |
| `getUser(login)` | `GET /users/{login}` |
| `getUserRepos(login, page)` | `GET /users/{login}/repos?per_page=30&page=…` |

Limits to keep in mind:

- **Rate limit.** Requests are unauthenticated, which allows **60 requests per hour per IP**. When the limit is hit, the app shows the time it resets. Failed 4xx requests are not retried.
- **Search depth.** The search API returns at most **1000 results**, so search paging stops at page 67 even when `total_count` is larger.

## Project structure

```
src/
  api/          GitHub API client and its tests
  components/   Header (search), UsersTable, UserInfo (profile), Repositories, Paginator
  types/        GitHub API response types
```
