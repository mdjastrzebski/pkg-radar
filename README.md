# pkg radar

A dashboard of your pinned npm packages: the latest version of each and when it was released.

- Newest releases come first. Releases from the last 7 days are highlighted, and those from the last 24 hours stand out the most.
- If prereleases (rc, beta, next, ...) are ahead of `latest`, the card shows up to two, one per upcoming major.minor version.
- Checked prerelease tags: `rc`, `beta`, `next`, `preview`, `alpha`, `canary`, `nightly`. The tags that a package does not use are checked again once a day.
- Pinned packages are stored in the browser's localStorage. There is no backend; data comes from the public npm registry.
- Data refreshes on load, and when you return to the tab after 10 minutes or more.

## Development

```bash
bun install
bun run dev    # start the dev server
bun run check  # type check, lint, and format check
bun run fix    # apply lint and format fixes
bun run build  # production build in dist/
```
