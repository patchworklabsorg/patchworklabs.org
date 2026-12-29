# patchworklabs.org

The website for [Patchwork Labs](https://patchworklabs.org), a 501(c)(3) nonprofit community of makers.

Built with Next.js (App Router), Tailwind CSS 4, and TypeScript.

## Development

```bash
bun install
bun dev
```

Open [http://localhost:3000](http://localhost:3000).

## Structure

- `src/app/page.tsx` — home page
- `src/app/ganymede/page.tsx` — Project Ganymede
- `src/app/team/page.tsx` — the team page (photos live in `public/team/`)
- `src/app/team/[name]/page.tsx`: a digital card for each team member (art and QR codes live in `public/team/cards/`)
- `src/lib/team.ts`: team names, roles, bios and card details
- `src/lib/site.ts` — shared links and contact addresses
- `src/app/globals.css` — palette (derived from the logo) and stitch/patch styles
- `public/outlook` — the Outlook signature add-in for staff (see `docs/outlook-addin.md`)

## Deploy

```bash
bun run build
```

Static output; deploys anywhere Next.js runs (e.g. Vercel).

## Agent sessions

[Entire](https://entire.com) records Claude Code and Codex sessions in this repo when its CLI is installed, and uploads them on `git push`. From a clone of this repo they go to a private repo.

**If you work from a fork, they go to your fork, and a public fork makes your transcripts public.** To stop the upload, run this once in the clone before you push. It covers every worktree:

```sh
entire configure --checkpoint-push-policy manual
```
