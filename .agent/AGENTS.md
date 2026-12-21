# Repository Guidelines

## Project Structure

This repository contains the Angular 22 frontend. `src/main.ts` bootstraps the app, and `src/app/app.routes.ts` defines top-level routes and access guards.

- Keep feature components, models, services, and routes together under `src/app/features/<feature>/`. Use `features/users/` as an example.
- Put application-wide guards, HTTP interceptors, services, and layouts in `src/app/core/`. Place reusable UI and models in `src/app/shared/`.
- Store static assets in `public/`. Edit global styles in `src/styles.css` and Angular Material theme settings in `src/material-theme.scss`.

## Development and Build Commands

Run commands from the repository root.

- `npm ci` installs dependencies from `package-lock.json`.
- `npm start` serves the app at `http://localhost:4200/` with automatic reload.
- `npm run watch` rebuilds the development bundle when files change.
- `npm run build` creates a production build under `dist/` and checks bundle size budgets.

The development API defaults to `https://localhost:7041/api`. Adjust `src/environments/environment.development.ts` if your local API uses another address. Production uses `/api`. Keep credentials out of frontend configuration.

## Coding Style and Naming

Use two spaces, single quotes in TypeScript, and a final newline. Prettier uses a 100-character print width and the Angular HTML parser. Format changed files with `npx prettier --write <file>`.

Use kebab-case filenames and PascalCase classes. For example, keep `UsersListComponent` in `users-list.ts` beside `users-list.html` and `users-list.css`. Follow existing standalone components that use `OnPush`, `inject()`, and signals.

## Testing

Run `npm test` for interactive testing or `npm test -- --watch=false` for a single run. Angular CLI uses Vitest and jsdom. Place `*.spec.ts` beside the code under test. See `src/app/app.spec.ts` for Angular TestBed setup.

No minimum coverage threshold is configured. Add regression tests for fixes. For access changes, check navigation and direct route access for ESKA, Admin, and Normal users.

## Commits and Pull Requests

Keep commits focused and use short, imperative subjects such as `Close mobile menu when clicking outside`. In pull requests, explain the change, link related issues, and list verification steps. For UI changes, include desktop and mobile screenshots in both themes. Use fictional records and mask contact details.
