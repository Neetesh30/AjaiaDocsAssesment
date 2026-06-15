# Architecture Note

The app uses Laravel 12 for the backend API and React + Vite for the frontend UI.

## Priorities
- Keep the product slice focused on creation, editing, upload, and sharing.
- Use Laravel Sanctum for lightweight auth and simple document APIs.
- Use a small SQLite-compatible database setup for persistence.

## Why this approach
- It keeps the implementation fast and easy to run locally.
- It demonstrates real product workflows without overbuilding collaboration features.
- It is stable enough for reviewers to test the main user journey quickly.
