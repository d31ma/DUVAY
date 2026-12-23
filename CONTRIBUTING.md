# Contributing to DuVay

Thank you for helping. Everyone follows the [Code of Conduct](CODE_OF_CONDUCT.md).
By contributing, you agree that your work is released under the [MIT License](LICENSE).

## Before you start

For a large change, [open an issue](https://github.com/d31ma/DUVAY/issues) first
so we can agree on it. Report security problems as [SECURITY.md](SECURITY.md)
says, not in an issue.

## Branches

- Start from `develop`, on a `feat/<name>` or `fix/<name>` branch.
- Open your pull request against `develop`. `main` only receives releases.
- Do not rewrite a branch after you pushed it.

## Rules for a change

- Write a test first, then the change.
- No dependencies are added to the framework.
- Styles use design tokens (`--w-*`). Edit tokens in `tokens/`, then run
  `bun run tokens:build`.
- Web components use light DOM and must work with a keyboard and a screen reader.
- A change to a public API updates its docs page in `website/` and the
  `Unreleased` part of [CHANGELOG.md](CHANGELOG.md).

## Check your change

Install as shown in [Build and test](README.md#build-and-test), then run:

```sh
bun run build
bun run verify
bun run typecheck
bun run sizes:check
bun run test:components
bun scripts/crap.test.mjs
bun run --cwd website test:ty
bun run docs:build
```

GitHub Actions does not run on pull requests into `develop`, so say in your pull
request which of these you ran and their result.
