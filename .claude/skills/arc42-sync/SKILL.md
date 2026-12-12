---
name: arc42-sync
description: >-
  Audit and update arc42 architecture documentation in an Astro/Starlight
  monorepo so chapters, diagrams, and glossary entries stay aligned with actual
  code, project structure, build configuration, and ADRs. Use after adding or
  moving projects, changing system boundaries or runtime flows, updating
  infrastructure/CI, or checking for documentation drift before a release.
---

# arc42 Sync (Astro / Starlight + Nx .NET/JS Monorepo)

Keep the **arc42** architecture documentation in `docs/` synchronized with the
actual state of the monorepo (`apps/`, `libs/`, `packages/`, `examples/`,
`.github/workflows/`, `Directory.Build.props`, `Directory.Packages.props`, and
ADRs) without inventing unverified system behavior.

## Repository Map

- **Docs root:** `docs/src/content/docs/`
- **arc42 chapters:** `docs/src/content/docs/arc42/`
  - `01-introduction-and-goals.md`
  - `02-constraints.md`
  - `03-context-and-scope.md`
  - `04-solution-strategy.md`
  - `05-building-block-view.md`
  - `06-runtime-view.md`
  - `07-deployment-view.md`
  - `08-crosscutting-concepts.md`
  - `09-architecture-decisions.md`
  - `10-quality-requirements.md`
  - `11-risks-and-technical-debt.md`
  - `12-glossary.md`
- **ADRs:** `docs/src/content/docs/decisions/`
- **Concepts:** `docs/src/content/docs/concepts/`
- **Starlight config:** `docs/astro.config.mjs`

---

## Code-to-arc42 Mapping Guide

Use this mapping to decide which chapters need inspection or updates based on
what changed:

| Monorepo Change                                                                                                                             | Primary arc42 Chapters to Check                      |
| :------------------------------------------------------------------------------------------------------------------------------------------ | :--------------------------------------------------- |
| New/moved/removed projects in `apps/`, `libs/`, `packages/`, `examples/`, or `pnpm-workspace.yaml`                                          | **05 Building Block View**, **04 Solution Strategy** |
| External APIs, webhooks, NuGet publishing (`release.yml`), or third-party integrations                                                      | **03 Context and Scope**, **07 Deployment View**     |
| New request flows, background jobs, messaging, or cross-service interactions                                                                | **06 Runtime View**                                  |
| CI/CD workflows (`.github/workflows/*`), GitHub Pages deploy, Docker, hosting, or `Directory.Build.props` target framework/output changes   | **07 Deployment View**, **02 Constraints**           |
| Logging, auth, error handling, testing/coverage conventions, Central Package Management (`Directory.Packages.props`), or Nx caching/tagging | **08 Crosscutting Concepts**                         |
| New, accepted, deprecated, or superseded ADRs                                                                                               | **09 Architecture Decisions**                        |
| Performance/reliability/security targets or test thresholds                                                                                 | **10 Quality Requirements**                          |
| Known shortcuts, temporary workarounds, or deferred architectural work                                                                      | **11 Risks and Technical Debt**                      |
| New domain entities, acronyms, or workspace-specific terms                                                                                  | **12 Glossary**                                      |

---

## Workflow

### Phase 1: Detect Scope of Drift (Read First)

Determine what changed or needs auditing before editing any Markdown:

1. **Identify the change set:**
   - If invoked after code changes or on a branch/PR, inspect `git status` and
     `git diff` (or recent commits) to see modified projects, configs, and
     workflows.
   - If invoked as a full documentation audit, scan the workspace layout
     (`pnpm-workspace.yaml`, `nx.json`, `Directory.Build.props`,
     `Directory.Packages.props`, `apps/`, `libs/`, `packages/`, `examples/`,
     `.github/workflows/`).
2. **Read existing arc42 chapters & ADRs:**
   - Read the mapped arc42 chapters completely so you preserve their structure,
     tone, diagram syntax (PlantUML/Starlight components), and frontmatter.
   - Check `decisions/` so arc42 updates reflect `Accepted` ADRs rather than
     contradicting them.

### Phase 2: Report Findings Before Large Edits

Present a concise **Drift Report** listing:

- **Verified mismatches:** Concrete discrepancies between code/config and arc42
  (e.g., a new `apps/billing-api` project missing from **05 Building Block
  View**, or a switch from `apps/`+`libs/` to `packages/`+`examples/`).
- **Missing facts / ambiguities:** Items that cannot be verified from code alone
  (e.g., business goals, SLAs, external stakeholder contacts, or runtime failure
  handling).
- **Proposed chapter updates:** Exact files and sections you plan to update.

If only minor, factual updates are needed (such as adding a new library to
Section 05 and a glossary entry to Section 12), proceed directly after stating
the changes. If broad rewrites or undocumented business decisions are involved,
ask the user for confirmation or missing details first.

### Phase 3: Apply Updates Cleanly

When editing arc42 files in `docs/`:

1. **Preserve Starlight Frontmatter & Navigation:**
   - Keep existing `title`, `description`, `sidebar` (`order`, `label`,
     `badge`), and any custom frontmatter intact.
   - Ensure headings remain clean and hierarchical (`##`, `###`) so Starlight's
     right-hand table of contents stays scannable.
2. **Keep Sections Focused & Non-Redundant:**
   - **05 Building Block View:** Document static decomposition (apps,
     libraries/packages, responsibilities, and dependencies)—not step-by-step
     runtime sequences.
   - **06 Runtime View:** Document dynamic interactions for important scenarios
     only—not every CRUD endpoint.
   - **08 Crosscutting Concepts:** Document patterns applied across multiple
     projects (e.g., Central Package Management, Nx project conventions,
     telemetry, validation)—not single-service implementation details.
   - **09 Architecture Decisions:** Link to ADRs in `decisions/` with one-line
     summaries; never copy full ADR prose into Section 09.
3. **Update Diagrams & Links:**
   - Update PlantUML diagrams (fenced `plantuml` blocks) or tables in affected
     sections to match current project names and boundaries.
   - Verify internal links follow Starlight's slug conventions (no broken
     relative paths).
4. **No Hallucinated Facts:**
   - Only document behavior verified in the repository, ADRs, or user answers.
   - Record unconfirmed operational details or temporary compromises explicitly
     in **11 Risks and Technical Debt** or mark them `TBD`.

### Phase 4: Verify

- Review `git diff docs/` to verify formatting, valid YAML frontmatter, intact
  links, and consistent terminology with **12 Glossary**.
- Optionally run `pnpm --filter docs build` (or the workspace docs build command
  in `docs/package.json`) if available to confirm Astro/Starlight builds with
  zero broken links or frontmatter errors.
