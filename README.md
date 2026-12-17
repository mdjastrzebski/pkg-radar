# pkg radar

See the latest versions of your favorite npm packages, and when they were released.

**Open the app: [https://pkg-radar.pages.dev](https://pkg-radar.pages.dev)**

[![pkg radar showing eight pinned packages, with the two released today highlighted in green](docs/screenshot.jpg)](https://pkg-radar.pages.dev)

Pin the packages that you follow, and open the page to see what is new. There is no account and no backend. Your pins stay in your browser, and the data comes directly from the public npm registry.

## What you see

The newest releases come first, and the color shows how recent they are:

| Latest release     | Card                               |
| ------------------ | ---------------------------------- |
| Today or yesterday | Bright green, with a **New** badge |
| In the last 7 days | Soft green                         |
| Older              | Grey                               |

A card also shows up to two upcoming versions, such as a release candidate or a canary build. They appear only when they are ahead of the latest version. Click a card to open the package on npm.

## How it works

The full npm record of a package lists every version ever published. For Vite, that is a 4.6 MB download. pkg radar sends a few small requests instead:

1. It asks for the version behind each [dist-tag](https://docs.npmjs.com/cli/commands/npm-dist-tag): `latest`, `rc`, `beta`, `next`, `preview`, `alpha`, `canary`, and `nightly`.
2. If several upcoming versions share a major.minor number, it keeps the most stable one, in the order above.
3. It reads the release date from the `Last-Modified` header of the package file, without downloading the file.

The page remembers which tags each package uses, and checks the full list again once a day. Versions refresh when you load the page, and when you return to the tab after 10 minutes or more.

There are two known limits:

- Prereleases under other tags, such as `v9-rc`, do not appear.
- Dates of very old releases can be wrong by weeks. For example, `left-pad` 1.3.0 shows May 2018 instead of April 2018.

## Development

You need [Bun](https://bun.sh) and Node.js 22.12 or later.

```bash
git clone https://github.com/mdjastrzebski/pkg-radar.git
cd pkg-radar
bun install
bun run dev
```

Then open http://localhost:5173.

| Command         | What it does                             |
| --------------- | ---------------------------------------- |
| `bun run check` | Checks types, lint rules, and formatting |
| `bun run fix`   | Fixes lint and formatting problems       |
| `bun run build` | Builds the site into `dist/`             |

The app uses React, Vite, Tailwind CSS, TypeScript, and Biome. The npm requests are in [`src/services/npm-api.ts`](src/services/npm-api.ts).

Every push to `main` publishes the site to Cloudflare Pages. To publish it by hand:

```bash
bun run build
bunx wrangler pages deploy dist --project-name pkg-radar --branch main
```
