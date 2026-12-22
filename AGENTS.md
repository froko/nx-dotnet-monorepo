# AGENTS.md

Nx + pnpm monorepo for .NET projects (via `@nx/dotnet`) with an Astro Starlight
docs site in `docs/`. Human-facing documentation lives in
[`README.md`](./README.md); this file holds the instructions for coding agents.

## Commands

- `pnpm restore` — restore .NET projects; run once after creating or pulling
  projects (Nx builds with `--no-restore`).
- `pnpm build`, `pnpm test`, `pnpm lint`, `pnpm format` — `nx run-many` over all
  projects. Single project: `nx build <project>`, `nx test <project>`.
- `nx pack <project>` / `nx run-many -t pack` — build `.nupkg`/`.snupkg` into
  `dist/packages/`.
- Before finishing a change, run `pnpm lint`, `pnpm build` and `pnpm test`.

## Workspace layout

Every project folder must be registered in `pnpm-workspace.yaml`.

- **Applications** (default): `apps/` for deployable apps, `libs/` for internal
  libraries.
- **Publishable NuGet libraries**: `packages/` for packed libraries and their
  tests, `examples/` for sample apps that consume them.

## Creating .NET projects

Always use the wrapper script, never plain `dotnet new`:

```bash
scripts/new-dotnet-project.sh classlib -o libs/my-lib -n MyLib
scripts/new-dotnet-project.sh webapi   -o apps/my-api -n MyApi
scripts/new-dotnet-project.sh xunit    -o libs/my-lib-tests -n MyLib.Tests
```

It adds a `project.json` with the shared `format`/`lint` (and coverage-enabled
`test`) targets and tidies the `.csproj`. Extra arguments go to `dotnet new`;
test projects are detected from the template or a `-tests` suffix (override with
`TEST_PROJECT=1|0`).

When editing `.csproj` files by hand:

- Do not re-declare `TargetFramework`, `Nullable` or `ImplicitUsings` — they are
  inherited from `Directory.Build.props`.
- Never put `Version` on a `<PackageReference>`: Central Package Management is
  enabled, so add a `<PackageVersion>` to `Directory.Packages.props` instead
  (otherwise restore fails with `NU1008`).

## Converting to the NuGet library layout

When asked to switch from `apps/`+`libs/` to `packages/`+`examples/`, update
**every** place that names the folders (full guide in the README, section
_Converting from the application layout_):

1. `pnpm-workspace.yaml` and `.prettierignore`: replace `apps`/`libs` with
   `packages`/`examples` (keep `docs`).
2. `git mv` libraries to `packages/` and apps to `examples/`; fix the relative
   `$schema` and `ProjectReference` paths in the moved files.
3. Set `PackageId`, `Description` and `<IsPackable>true</IsPackable>` on each
   library and `IsPackable=false` on tests and examples. Put the shared NuGet
   metadata in `Directory.Build.props` using the README snippet (SPDX
   `PackageLicenseExpression` only, no SourceLink package reference).
4. Delete the empty `apps/`/`libs/` folders, then run `pnpm restore`,
   `pnpm build`, `pnpm test`, `nx run-many -t pack` and `pnpm format`.

Publishing needs no code change; point the user to the README's _Repository
setup_ for the one-time nuget.org trusted publishing setup.

## Code style and build rules

- Style and analyzer rules live in `.editorconfig` and are enforced during
  build. In CI all warnings are errors (except NU1901–NU1904), so keep the build
  warning-free locally.
- Public members of non-test projects need XML doc comments (CS1591). C# files
  are UTF-8 with BOM.
- Coverage settings live in `coverage.runsettings`; reports go to
  `dist/coverage/<project>`.
- Docs are served under a base path: use relative links in content and hero
  actions (sidebar links in `astro.config.mjs` get the base path automatically).

## Commits, PRs and releases

- Commit messages and PR titles follow Conventional Commits (validated by the
  `Lint PR` workflow). `feat` → minor, `fix` → patch, `!` or a
  `BREAKING CHANGE:` footer → major; `docs`, `build`, `ci` and `chore` do not
  release.
- Releases are fully automated by semantic-release in the manual `Release`
  workflow. Never edit `<Version>` in `Directory.Build.props` and never push
  NuGet packages by hand.

## GitHub Actions

- Pin actions to full commit SHAs with the version as a comment.
- Use `pull_request`, never `pull_request_target`.
- No dependency caches in the release workflow.
