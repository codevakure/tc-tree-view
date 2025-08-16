# Contributing to TC Tree View

Thanks for your interest in contributing! This guide explains how to set up your environment, make changes, and submit a pull request.

## Getting Started

- Fork the repository and clone your fork
- Use a recent LTS version of Node.js
- Install dependencies: npm install

## Development

- Build once: npm run build
- Watch JS + serve example: npm run dev (then open dist/example.html)

Key folders:
- src/ — component source (web component + styles)
- dist/ — build output

## Branching & Commits

- Create a feature branch: feature/<short-name>
- Use clear commit messages in imperative mood, e.g., "add click event detail"

## Testing Locally

- Build the library: npm run build
- Open dist/example.html in a browser to verify visuals and interactions

## Linting & Style

- Keep code readable and consistent; prefer small, focused changes
- Avoid introducing new dependencies unless necessary

## Pull Requests

- Rebase on latest master before opening a PR
- Include a concise description, screenshots/GIFs for visual changes
- Link issues if applicable

## Releasing (Maintainers)

- Ensure version is updated appropriately
- Publish scripts:
  - Dry run: npm run publish:dry
  - Patch: npm run release:patch
  - Minor: npm run release:minor
  - Major: npm run release:major

## Code of Conduct

Be respectful and inclusive. Assume positive intent. Report issues via the repository’s issue tracker.
