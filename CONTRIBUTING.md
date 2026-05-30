# Contributing to WorkFlow

Thank you for your interest in WorkFlow. This document outlines how to contribute during the hackathon and beyond.

## Getting Started

1. Fork the repository and clone locally.
2. Copy environment files (`server/.env`, `client/.env` from `.env.example`).
3. Install dependencies (no MongoDB needed):
   ```bash
   npm run install:all
   ```
4. Seed demo data (optional):
   ```bash
   npm run seed
   ```
5. Start development:
   ```bash
   npm run dev
   ```

## Branch Naming

- `feature/<short-description>` — new features
- `fix/<short-description>` — bug fixes
- `docs/<short-description>` — documentation only

## Commit Messages

Use clear, imperative messages:

- `feat: add AI work-log verification endpoint`
- `fix: correct overdue task filter for managers`
- `docs: update README deployment section`

## Pull Request Checklist

- [ ] Code runs locally (`npm run dev`)
- [ ] No secrets committed (`.env` stays gitignored)
- [ ] README updated if behavior or setup changed
- [ ] Role-based flows tested (manager + employee)

## Code Style

- TypeScript for client and server
- Prefer small, focused modules under `server/src/` and `client/src/`
- Match existing Tailwind patterns for UI consistency

## Reporting Issues

Include: steps to reproduce, expected vs actual behavior, role (manager/employee), and screenshots when UI-related.
