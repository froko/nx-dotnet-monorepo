# Nx .NET/JS MonoRepo starter project

A solid starting point for your new Nx based mixed .NET/JavaScript MonoRepo.

## What's included?

- pnpm workspace
- Nx
- .NET support via the official
  [`@nx/dotnet`](https://nx.dev/docs/technologies/dotnet/introduction) plugin
  (targeting `net10.0`, centralized build output to `dist/`)
- semantic-release, including NuGet publishing via nuget.org trusted publishing
  for the publishable-library layout
- GitHub Actions (pinned to commit SHAs) for linting PR titles with Conventional
  Commit rules, CI (with coverage summary), Release and deploying the docs to
  GitHub Pages
- Arc42 documentation template with Astro Starlight
- AI assistant skills for writing ADRs, concept pages and keeping the arc42
  documentation in sync (see [Documentation skills](#documentation-skills))

## Prerequisites

- [Node.js](https://nodejs.org/) (see `.nvmrc`)
- [pnpm](https://pnpm.io/)
- [.NET SDK 10.0](https://dotnet.microsoft.com/) (LTS, pinned in `global.json`;
  required by the `@nx/dotnet` plugin)

## Getting Started

1. Run the following command to create a new project-name

   `npx degit https://github.com/froko/nx-dotnet-monorepo <project-name>`

2. Run `pnpm install`

3. Change into the project directory and create a first commit with

   ```bash
   git init
   git add .
   git commit -m "chore: initial commit"
   ```

4. Make it yours by changing some information in the following files
   - `README.md` (project name, description, usage instructions)
   - `package.json` (name, description, author, repository url)
   - `docs/astro.config.mjs` (title, social url)
   - `docs/src/content/docs/index.mdx` (title)

5. Commit your changes

   ```bash
   git add .
   git commit -m "chore: update project information"
   ```

6. Start adding projects and libraries

## Available commands on the root level

- `pnpm install` - Install all dependencies
- `pnpm format` - Format all projects
- `pnpm lint` - Lint all projects
- `pnpm build` - Build all projects
- `pnpm test` - Run all tests
- `pnpm restore` - Restore NuGet packages for all .NET projects
- `pnpm affected` - Lint, Build & Test all affected projects
- `pnpm all` - Lint, Build & Test all projects

## Workspace structure

This template supports two common use cases. Pick the layout that matches your
goal — or mix them, since both are just folders of Nx projects.

### Use case 1 — Applications (default)

Building one or more deployable applications backed by shared libraries:

- `apps/` — deployable applications (web APIs, services, CLIs, …)
- `libs/` — internal libraries consumed by the apps in this repo

This is the layout the template ships with (`apps/*` and `libs/*` are already
registered in `pnpm-workspace.yaml`).

### Use case 2 — Publishable NuGet libraries

Building a library or a set of libraries to be published as NuGet packages, with
runnable samples that demonstrate them:

- `packages/` — libraries that are packed and published as NuGet packages
- `examples/` — sample apps that consume the packages locally

Projects under `packages/` are typically packable — set
`<IsPackable>true</IsPackable>` (the default for class libraries) and run
`nx pack <project>` to produce a `.nupkg`. The `@nx/dotnet` plugin exposes a
`pack` target for every library.

#### Converting from the application layout

If you started with the default `apps/` + `libs/` layout and want to switch to
publishable packages, update every place that names the folders — otherwise the
workspace ends up inconsistent:

1. **`pnpm-workspace.yaml`** — replace the `apps/*` and `libs/*` globs with
   `packages/*` and `examples/*` (keep `docs`):

   ```yaml
   packages:
     - 'packages/*'
     - 'examples/*'
     - 'docs'
   ```

2. **`.prettierignore`** — replace the `apps` and `libs` lines with `packages`
   and `examples` (keep `docs` and the rest):

   ```
   packages
   examples
   docs

   CHANGELOG.md
   pnpm-lock.yaml
   ```

3. **Move existing projects** — relocate libraries from `libs/` into `packages/`
   and apps from `apps/` into `examples/` (use `git mv` to preserve history),
   then fix the relative `$schema` path and any `ProjectReference`/`reference`
   paths in the moved `project.json`/`.csproj` files. The template ships a
   sample in `libs/sample-lib` and `libs/sample-lib-tests`; move or replace it.
   If you'd rather start clean, delete the samples and scaffold fresh projects
   with the [wrapper script](#recommended-scaffold-with-the-wrapper-script).

4. **Make the libraries packable** — set `PackageId`, `Description` and
   `<IsPackable>true</IsPackable>` for each library (keep test projects and
   examples `IsPackable=false`) and put the shared NuGet metadata (`Authors`,
   license, repository URLs, README, symbols, …) into `Directory.Build.props`
   (adapt the values):

   ```xml
   <PropertyGroup>
     <Authors>Jane Doe</Authors>
     <Copyright>Copyright (c) Jane Doe</Copyright>
     <PackageLicenseExpression>MIT</PackageLicenseExpression>
     <PackageProjectUrl>https://github.com/owner/repo</PackageProjectUrl>
     <RepositoryUrl>https://github.com/owner/repo.git</RepositoryUrl>
     <RepositoryType>git</RepositoryType>
     <PublishRepositoryUrl>true</PublishRepositoryUrl>
     <PackageReadmeFile>README.md</PackageReadmeFile>
     <IncludeSymbols>true</IncludeSymbols>
     <SymbolPackageFormat>snupkg</SymbolPackageFormat>
   </PropertyGroup>
   <ItemGroup Condition="'$(IsPackable)' != 'false'">
     <None Include="$(RepoRoot)README.md" Pack="true" PackagePath="\" Visible="false" />
   </ItemGroup>
   ```

   - Use the SPDX `PackageLicenseExpression` for OSI-approved licenses and don't
     also set `PackageLicenseFile` (NuGet rejects both). A `LICENSE` file in the
     repository root is still useful for GitHub.
   - Don't add a `Microsoft.SourceLink.GitHub` package reference: SourceLink is
     built into the .NET SDK.
   - Optional package icon: a square 128×128 PNG (e.g. `assets/nuget-icon.png`)
     with `<PackageIcon>icon.png</PackageIcon>` and
     `<None Include="$(RepoRoot)assets/nuget-icon.png" Pack="true" PackagePath="\icon.png" Visible="false" />`.
   - The README is shown on nuget.org, where relative links don't work: use
     absolute GitHub URLs in it.

5. **Set up publishing** — the release workflow publishes everything under
   `packages/` automatically; only the one-time
   [nuget.org trusted publishing](#nugetorg-trusted-publishing-publishable-library-layout-only)
   setup is needed.

6. **Remove the now-empty `apps/`/`libs/` folders**, then run `pnpm restore`
   followed by `pnpm build`, `pnpm test`, `nx run-many -t pack` and
   `pnpm format` to verify.

> Working with an AI assistant? `AGENTS.md` contains a condensed version of this
> checklist, so you can simply ask it to "convert the workspace to publishable
> NuGet libraries".

### Customizing the layout

You can add more directories or rename the default ones by editing
`pnpm-workspace.yaml`. Nx automatically adheres to these changes — any
`.csproj`, `.fsproj` or `.vbproj` found under a registered folder is picked up.

## Adding .NET projects

.NET projects are created with the standard `dotnet new` CLI. The `@nx/dotnet`
plugin automatically detects any `.csproj`, `.fsproj` or `.vbproj` file and adds
the corresponding Nx targets (`build`, `restore`, `clean`, `publish`, `pack`,
`run`, `watch`). The `format`, `lint` and `test` targets are not inferred by the
plugin — they come from the workspace-standard `project.json` added by the
[wrapper script](#recommended-scaffold-with-the-wrapper-script) (`format` runs
`dotnet format`, `lint` runs `dotnet format --verify-no-changes`, and `test`
runs `dotnet test` with coverage).

> **Prefer the wrapper script.** Calling `dotnet new` directly produces a
> `.csproj` that duplicates the repo-wide defaults and pins package versions
> inline, which breaks Central Package Management. Use
> [`scripts/new-dotnet-project.sh`](#recommended-scaffold-with-the-wrapper-script)
> so this is handled for you, or clean the project up by hand afterwards.

For an **application** workspace (`apps/` + `libs/`):

```bash
# Create a web API application
dotnet new webapi -o apps/my-api -n MyApi

# Create a class library
dotnet new classlib -o libs/my-lib -n MyLib

# Create a test project
dotnet new xunit -o libs/my-lib-tests -n MyLib.Tests

# Add a project reference
dotnet add libs/my-lib-tests/MyLib.Tests.csproj reference libs/my-lib/MyLib.csproj
```

For a **publishable NuGet library** workspace (`packages/` + `examples/`):

```bash
# Create a library to be packed & published
dotnet new classlib -o packages/my-package -n MyPackage

# Create a test project for it
dotnet new xunit -o packages/my-package-tests -n MyPackage.Tests

# Create a sample app that consumes the package
dotnet new console -o examples/my-package-sample -n MyPackage.Sample

# Add project references
dotnet add packages/my-package-tests/MyPackage.Tests.csproj reference packages/my-package/MyPackage.csproj
dotnet add examples/my-package-sample/MyPackage.Sample.csproj reference packages/my-package/MyPackage.csproj
```

> Remember to register `packages/*` and `examples/*` in `pnpm-workspace.yaml`
> (see [Workspace structure](#workspace-structure)) before adding projects
> there.

### Recommended: scaffold with the wrapper script

Use `scripts/new-dotnet-project.sh` instead of calling `dotnet new` directly. It
runs the same `dotnet new` command and then:

1. drops in a workspace-standard `project.json` so the project gets the shared
   Nx targets automatically (a `format` and a `lint` target for every project,
   plus a coverage-enabled `test` target for test projects), and
2. tidies the generated `.csproj` so it follows the repo conventions (see
   [How the `.csproj` is tidied](#how-the-csproj-is-tidied)).

```bash
# Application workspace
scripts/new-dotnet-project.sh classlib -o libs/my-lib -n MyLib            # internal library
scripts/new-dotnet-project.sh webapi   -o apps/my-api -n MyApi            # application
scripts/new-dotnet-project.sh xunit    -o libs/my-lib-tests -n MyLib.Tests  # test project

# Publishable NuGet library workspace
scripts/new-dotnet-project.sh classlib -o packages/my-package -n MyPackage              # publishable package
scripts/new-dotnet-project.sh xunit    -o packages/my-package-tests -n MyPackage.Tests  # test project
scripts/new-dotnet-project.sh console  -o examples/my-package-sample -n MyPackage.Sample  # sample app
```

Test projects are detected from the template (`xunit`/`nunit`/`mstest`) or an
output directory ending in `-tests`. Force the choice with the `TEST_PROJECT`
env var (`TEST_PROJECT=1` / `TEST_PROJECT=0`). Any extra arguments are passed
straight through to `dotnet new`.

Common defaults (`TargetFramework`, `Nullable`, `ImplicitUsings`, central output
to `dist/`) are configured in the root `Directory.Build.props` and inherited by
every project.

#### How the `.csproj` is tidied

`dotnet new` emits a `.csproj` that repeats globally-defined properties and pins
package versions inline — neither of which fits this repo. The wrapper rewrites
the freshly generated `.csproj` so it:

- **Inherits from `Directory.Build.props`.** Properties that are configured
  centrally (`TargetFramework`, `ImplicitUsings`, `Nullable`) are removed from
  the project file so they are inherited instead of duplicated. An empty
  `<PropertyGroup>` left behind is dropped.
- **Uses Central Package Management (CPM).** This repo enables CPM in
  `Directory.Packages.props` (`ManagePackageVersionsCentrally` is `true`). The
  wrapper strips the inline `Version="…"` from every `<PackageReference>` and
  records it as a `<PackageVersion>` entry in `Directory.Packages.props`. With
  CPM enabled, leaving a `Version` on a `<PackageReference>` makes restore fail
  with `NU1008`.

If you scaffold a project with plain `dotnet new` (or add references by hand),
apply the same two rules yourself: remove the inherited properties, and move
each package version from the `<PackageReference>` into a `<PackageVersion>` in
`Directory.Packages.props`.

Because the plugin builds with `--no-restore`, run `pnpm restore` (or
`dotnet restore`) once after creating or pulling new .NET projects:

```bash
pnpm restore
nx build my-api
nx test my-lib-tests
```

> **Note:** The template ships with a minimal sample .NET project
> (`libs/sample-lib` and `libs/sample-lib-tests`). The `@nx/dotnet` plugin
> requires at least one `.csproj`/`.fsproj` to be present in the workspace, so
> this sample keeps the workspace valid out of the box. Replace or delete it
> once you have added your own .NET projects.

## Packing & publishing NuGet packages

When using the publishable-library layout, the `@nx/dotnet` plugin provides a
`pack` target for every library, which builds a `.nupkg` into the central
`dist/` output:

```bash
# Pack a single package
nx pack my-package

# Pack every package in the workspace
nx run-many -t pack
```

Set package metadata (`PackageId`, `Authors`, `Description`, `RepositoryUrl`, …)
either per project in the `.csproj` or centrally in the root
`Directory.Build.props` (see step 4 of the
[conversion](#converting-from-the-application-layout)).

You don't push packages manually: as soon as there are projects under
`packages/`, the release workflow packs them and pushes them to nuget.org.

## Releasing

Run the **Release** workflow (Actions → Release → Run workflow) on `main` (or
`develop` for `-beta.N` prereleases). It lints, builds and tests the workspace,
then semantic-release

1. calculates the next version from the Conventional Commits since the last
   `vX.Y.Z` tag,
2. writes it into `Directory.Build.props` (`scripts/release.sh`) and, in the
   publishable-library layout, packs and pushes the NuGet packages,
3. commits the version bump and `CHANGELOG.md`, tags the release and creates a
   GitHub release.

Without a previous tag the first release is `1.0.0`. To continue an existing
version line (e.g. a package already on nuget.org), tag the commit the new
history starts from and push the tag first, e.g.
`git tag -a v3.0.0 <commit> -m v3.0.0 && git push origin v3.0.0`. Together with
a `BREAKING CHANGE:` commit, the next release is then `4.0.0`.

## Repository setup

One-time steps after creating a repository from this template.

### Release bot (GitHub App)

The release pushes a commit and a tag to the protected `main` branch, which the
default `GITHUB_TOKEN` can't do. Use a GitHub App:

1. **Settings → Developer settings → GitHub Apps → New GitHub App**: any unique
   name, homepage URL of the repository, **Webhook → Active unchecked**,
   repository permissions **Contents**, **Issues** and **Pull requests**: _Read
   and write_, installable **Only on this account**.
2. Copy the **Client ID** (`Iv23li…`, not the numeric App ID) and create a
   private key under **Credentials → Key pairs → New key**. GitHub only keeps
   the public key; if you lose the private key, create a new one there.
3. **Install App** on the repository (_Only select repositories_).
4. Add the repository secrets `BOT_CLIENT_ID` (Client ID) and `BOT_PRIVATE_KEY`
   (the whole `.pem` content incl. the `BEGIN`/`END` lines):

   ```bash
   gh secret set BOT_CLIENT_ID --body "Iv23li..."
   gh secret set BOT_PRIVATE_KEY < path/to/key.pem
   ```

5. Add the app to the **bypass list of every ruleset that targets `main`**.
   GitHub applies all matching rulesets, and a bypass entry only exempts the app
   from the rules of its own ruleset — otherwise the release fails with
   _"Changes must be made through a pull request"_.

### Branch protection

Protect `main` with a ruleset: require pull requests, block force-pushes and
deletions, and require the status checks `Lint, build and test` and
`Validate PR title`.

### Docs on GitHub Pages

**Settings → Pages → Build and deployment → Source: GitHub Actions**. The `Docs`
workflow deploys the site on every push to `main` that touches `docs/` (or run
it manually). The site URL and base path are taken from the Pages settings.
Until Pages is enabled, the workflow skips the deployment with a notice instead
of failing.

### nuget.org trusted publishing (publishable-library layout only)

1. On nuget.org: your user → **Trusted Publishing** → add a policy with your
   GitHub owner, the repository name and the workflow file `release.yml` (file
   name only). Make sure the policy may also publish **new** packages.
2. Add the repository secret `NUGET_USER` with your nuget.org **profile name**
   (not your email address).

No NuGet API key is stored: the workflow exchanges a short-lived GitHub OIDC
token for a 1-hour nuget.org API key.

## AI assistant support

This template ships with a vendor-neutral [`AGENTS.md`](./AGENTS.md) instead of
settings for any specific tool. It follows the [AGENTS.md](https://agents.md)
convention and tells agents — among other things — which commands to run and to
scaffold new .NET projects with `scripts/new-dotnet-project.sh` so every project
gets the shared Nx targets.

Many assistants read `AGENTS.md` out of the box, among them OpenAI Codex, GitHub
Copilot's coding agent, VS Code, Cursor, Windsurf, Zed, Junie, opencode and
Jules (see the full list on [agents.md](https://agents.md)). Others need a small
local setting, which you can add without committing tool-specific config to the
repo:

- **Claude Code** reads `CLAUDE.md` — add one containing `@AGENTS.md` (or a
  symlink to `AGENTS.md`).
- **Aider** — add `read: AGENTS.md` to `.aider.conf.yml`.
- **Gemini CLI** — set `{ "context": { "fileName": "AGENTS.md" } }` in
  `.gemini/settings.json`.

### Documentation skills

The repository ships four assistant skills in
[`.claude/skills/`](./.claude/skills). Both Claude Code and OpenCode read this
folder, so the skills work in either tool without further setup. They help to
keep the documentation site in `docs/` consistent with the code:

| Skill                      | Use it to                                                                                                                                         |
| :------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| `grill-me-with-docs`       | Stress-test a feature or architecture proposal against the existing arc42 chapters, ADRs, concepts and code, then write the agreed documentation. |
| `adr-write`                | Create, update or supersede an Architecture Decision Record and keep arc42 chapter 09, the glossary and the sidebar in sync.                      |
| `arc42-sync`               | Audit the arc42 chapters against the actual projects, build configuration and ADRs and fix documentation drift.                                   |
| `starlight-concept-writer` | Write or update an evergreen concept page for a domain entity, mental model or cross-cutting pattern.                                             |

A typical flow is to start with `grill-me-with-docs` for a new design: it
challenges the proposal and, once the design is agreed, writes the resulting
ADRs, arc42 updates and concept pages. Use `adr-write` and
`starlight-concept-writer` directly when the decision or concept is already
clear. Run `arc42-sync` after adding or moving projects or changing the CI
setup, and before a release.

The skills write to these places in `docs/src/content/docs/`:

| Folder       | Content                                                                                        |
| :----------- | :--------------------------------------------------------------------------------------------- |
| `arc42/`     | The twelve arc42 chapters, numbered `01-introduction-and-goals.md` to `12-glossary.md`.        |
| `decisions/` | One ADR per decision, named `NNNN-short-title.md` (see its `index.md` for the conventions).    |
| `concepts/`  | Evergreen concept pages that explain an idea independently of a single decision or a tutorial. |

The skills are plain Markdown files with a short frontmatter, so you can ask an
assistant to run one by name (e.g. "use the `adr-write` skill to record the
decision to use Central Package Management") or adapt them to your project.
Diagrams in the documentation are written as fenced `plantuml` code blocks,
which the docs site renders through a local remark plugin.

### Generating richer configuration with Nx

Nx can additionally configure your repository for AI coding assistants. It sets
up the Nx MCP server, shared skills and an `AGENTS.md` (or assistant-specific
instruction file) so the assistant understands the workspace.

```bash
# Interactively pick the assistants to configure
pnpm exec nx configure-ai-agents

# Or configure specific ones non-interactively
pnpm exec nx configure-ai-agents --agents claude codex copilot --no-interactive

# Check whether existing configurations are up to date
pnpm exec nx configure-ai-agents --check
```

Supported agents include `claude`, `codex`, `copilot`, `cursor`, `gemini` and
`opencode`. Re-run the command after upgrading Nx to keep the generated
configuration current.

## References

- [pnpm](https://pnpm.io/)
- [pnpm Workspaces](https://pnpm.io/workspaces)
- [Nx](https://nx.dev/)
- [@nx/dotnet](https://nx.dev/docs/technologies/dotnet/introduction)
- [Nx AI integration](https://nx.dev/features/enhance-AI)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [semantic-release](https://semantic-release.gitbook.io/semantic-release)
- [Arc42](https://arc42.org/)
- [Astro](https://astro.build/)
- [Astro Starlight](https://starlight.astro.build/)
- [nx-monorepo](https://github.com/froko/nx-monorepo)
