---
name: adr-write
description: >-
  Create, update, or supersede Architecture Decision Records (ADRs) in an
  Astro/Starlight monorepo and keep arc42 Section 09 (Architecture Decisions)
  and navigation in sync. Use when capturing an architectural decision,
  documenting trade-offs and rejected options, changing ADR status (Proposed,
  Accepted, Deprecated, Superseded), or recording decisions that emerge from
  design discussions or code changes.
---

# ADR Write (Astro / Starlight + arc42 Monorepo)

Author, update, and supersede Architecture Decision Records (ADRs) stored in the
monorepo's Astro/Starlight documentation site (`docs/`), while keeping **arc42
Section 09** and Starlight frontmatter/navigation consistent.

## Repository Map

- **Docs root:** `docs/src/content/docs/`
- **ADR directory:** `docs/src/content/docs/decisions/`
- **arc42 Section 09:**
  `docs/src/content/docs/arc42/09-architecture-decisions.md`
- **arc42 Glossary:** `docs/src/content/docs/arc42/12-glossary.md`
- **Starlight config:** `docs/astro.config.mjs`
- **Workspace roots:** `apps/*`, `libs/*` (or `packages/*`, `examples/*`),
  `Directory.Build.props`, `Directory.Packages.props`

If exact paths in `docs/src/content/docs/` differ, inspect `docs/` first and
follow the existing directory layout and numbering scheme.

---

## Workflow

### Step 1: Inspect Existing ADRs & Context (Read First)

Before drafting anything:

1. **Scan existing ADRs:**
   - List all files in the ADR directory to find the highest existing number and
     determine the exact filename pattern (e.g., `0001-use-starlight.md` or
     `adr-0001-use-starlight.md`). Ignore `index.md`: it is the overview page,
     not an ADR. If there are no ADRs yet, start at `0001`.
   - Read existing ADRs to detect:
     - Numbering format (4-digit zero-padded `0001` vs. 3-digit `001`).
     - Template style already used in the repo (MADR, Nygard, or custom
       frontmatter).
     - Any existing `Accepted` or `Proposed` ADR that overlaps with or conflicts
       with the new decision.
2. **Check arc42 & codebase facts:**
   - Read `09-architecture-decisions.md` to see how ADRs are indexed or
     summarized there.
   - Check `01-introduction-and-goals.md` (quality goals) and
     `02-constraints.md` so decision drivers reference real project drivers.
   - Verify concrete technical facts in the repo (`Directory.Build.props`,
     `Directory.Packages.props`, `pnpm-workspace.yaml`, `apps/`, `libs/`,
     `packages/`) rather than guessing.

### Step 2: Confirm Missing Decision Inputs (Only If Needed)

If critical information is missing and cannot be inferred from the conversation
or repo, ask concisely before writing:

- **Status:** `Proposed` (default when still under review) or `Accepted` (when
  already decided/implemented).
- **Decision drivers / constraints:** What quality attribute or constraint
  forced the choice.
- **Rejected alternatives:** At least one credible alternative that was
  considered and why it lost.
- **Supersession:** Whether this replaces an earlier `Accepted` ADR.

Never invent benchmarks, SLAs, or rationale not grounded in the repo or user
input—mark unconfirmed items as `TBD`.

### Step 3: Write or Update the ADR File

Create the new ADR at `<adr-dir>/<next-number>-<kebab-case-slug>.md`:

#### Starlight Frontmatter

Include valid YAML frontmatter matching existing ADRs in `docs/`:

```yaml
---
title: 'ADR-0005: <Concise Decision Title>'
description:
  '<One-sentence summary of the architectural decision and its scope.>'
---
```

Preserve any custom frontmatter fields (sidebar, status, date, tags) if existing
ADRs in the repository use them.

#### ADR Body Template (MADR-Aligned)

Use this structure unless the repo already establishes a different ADR section
layout:

```markdown
- **Status:** Proposed | Accepted | Deprecated | Superseded by
  [ADR-XXXX](../xxxx-slug/)
- **Date:** YYYY-MM-DD
- **Deciders:** <Team / Role or TBD>
- **Affected Scope:** `<apps/...>`, `<libs/...>`, `<packages/...>`, or `docs/`

## Context and Problem Statement

<2–4 sentences describing the architectural problem, forces at play, and why a
decision is needed now.>

## Decision Drivers

- <Driver 1, e.g., package version compatibility via Central Package Management
  in `Directory.Packages.props`>
- <Driver 2, e.g., build/test isolation via the Nx affected graph>
- <Driver 3, e.g., operational latency or simplicity target>

## Considered Options

1. **<Option A — Chosen Option>**
2. **<Option B>**
3. **<Option C>**

## Decision Outcome

Chosen option: **<Option A>**, because <clear link back to the decision
drivers>.

### Consequences

- **Good:** <Concrete benefit gained>
- **Good:** <Second benefit>
- **Bad / Trade-offs:** <Accepted complexity, constraint, or downside
  introduced>
- **Follow-up:** <Concrete task, migration, or arc42 update required, if any>

## Pros and Cons of the Options

### <Option A>

- **Good:** <Pro>
- **Bad:** <Con>

### <Option B>

- **Good:** <Pro>
- **Bad:** <Con>
```

Links between pages must follow Starlight's trailing-slash URLs: from one ADR to
another use `../<number>-<slug>/`, and to an arc42 chapter use
`../../arc42/<nn>-<slug>/`.

### Step 4: Handle Superseding & Cross-References

If superseding an existing ADR:

1. Do not delete or rewrite the historical rationale of the old ADR.
2. Update the old ADR's Status line to
   `Superseded by [ADR-XXXX: <Title>](../xxxx-new-slug/)` (matching the repo's
   internal link convention).
3. Add a `Supersedes` reference in the new ADR.

Then keep the surrounding documentation in sync:

1. **Update arc42 Section 09 (`09-architecture-decisions.md`):**
   - If it maintains a summary table or list of key ADRs, add an entry linking
     to the new ADR (and update the status if an ADR was superseded).
   - Keep Section 09 concise—do not duplicate the full ADR text there.
2. **Update the Glossary (`12-glossary.md`):**
   - If the ADR introduces a new domain or architectural term used across the
     workspace, add a concise entry to the glossary.
3. **Check Starlight Navigation (`docs/astro.config.mjs`):**
   - If the ADR sidebar group uses `autogenerate`, no config edit is needed.
   - If the sidebar uses an explicit `items` array, register the new ADR slug in
     order.

### Step 5: Verify Before Finishing

- Confirm the ADR number is sequential with zero collisions.
- Confirm YAML frontmatter parses cleanly (`title` and `description` present and
  quoted when containing colons).
- Confirm all internal Markdown links match existing Starlight link conventions
  in `docs/`.
- Summarize the created/updated files and any follow-up actions (such as
  flipping status from `Proposed` to `Accepted` after PR review).
