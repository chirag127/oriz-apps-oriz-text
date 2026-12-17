# Oriz Text

Free, browser-only text tools at [oriz.in/text](https://oriz.in/text/): word counter, case and line tools, diff, Markdown editor, readability, transliteration, text to speech and optional on-device AI writing help.

## Where this repo lives

- Repo: `chirag127/oriz-text`.
- It is a Git submodule of the `oriz-apps` umbrella (`chirag127/oriz-apps`) at `apps/oriz-text/`.
- Workspace path: `C:/ws/repos/own/public/oriz-apps/apps/oriz-text`.
- It is self-contained. Kit packages are vendored in `vendor/*.tgz`.

## Commands

```sh
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm check:budget
pnpm test:e2e
```

See `AGENTS.md` and `okf/index.md` for architecture and rules.

## License

AGPL-3.0-or-later
