---
name: starlight-concept-writer
description: >-
  Create and maintain evergreen domain and architectural concept pages in an
  Astro/Starlight monorepo without duplicating ADRs or arc42 chapters. Use when
  documenting a core domain entity, mental model, cross-cutting pattern,
  protocol, or invariant that developers need to understand independently of a
  single decision or step-by-step tutorial.
---

# Starlight Concept Writer (Astro / Starlight Monorepo)

Author and refine evergreen concept documentation in
`docs/src/content/docs/concepts/` so developers have a clear, canonical
explanation of **what a concept is, how it works mentally, and how it is used
across the workspace**—while keeping decision rationale in **ADRs** and system
structure in **arc42**.

## Repository Map

- **Docs root:** `docs/src/content/docs/`
- **Concepts directory:** `docs/src/content/docs/concepts/` (verify exact path
  on first run)
- **arc42 chapters:** `docs/src/content/docs/arc42/` (especially
  `08-crosscutting-concepts.md` and `12-glossary.md`)
- **ADRs:** `docs/src/content/docs/decisions/`
- **Starlight config:** `docs/astro.config.mjs`
- **Codebase:** `apps/*`, `libs/*` (or `packages/*`, `examples/*`)

If directory names under `docs/src/content/docs/` differ, inspect `docs/` first
and match the repository's existing folder and slug conventions.

---

## Content Boundaries (What Belongs Here vs. Elsewhere)

Keep strict separation across the documentation types:

| Pillar                    | Answers                                                                                   | Belongs in `concepts/`?                                                                       |
| :------------------------ | :---------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------- |
| **Concept (`concepts/`)** | _What is this idea/entity/pattern, why does it exist, and what are its rules/invariants?_ | **Yes** — evergreen explanation, mental model, lifecycle/states, and cross-repo usage.        |
| **ADR (`decisions/`)**    | _Why did we choose X over Y at a point in time, and what were the trade-offs?_            | **No** — link to the relevant ADR instead of repeating rejected options or historical debate. |
| **arc42 (`arc42/`)**      | _How is the concrete system decomposed, deployed, and wired together?_                    | **No** — keep service-level topology in arc42; link to Section 05/06/08 when helpful.         |
| **How-to / Tutorial**     | _What commands or steps do I run right now to accomplish task Z?_                         | **No** — keep explanations conceptual; link to READMEs or guides for procedures.              |

---

## Workflow

### Step 1: Check Existing Concepts, Glossary & Code (Read First)

Before creating or editing a concept page:

1. **Search `concepts/` for existing coverage:**
   - Read related concept pages to avoid creating duplicate or overlapping
     definitions.
   - Note the file naming style (`kebab-case.md` or `.mdx`), frontmatter keys,
     and cross-link format.
2. **Check `arc42` & `decisions/`:**
   - Read `12-glossary.md` to ensure terminology matches canonical names already
     defined in the workspace.
   - Read `08-crosscutting-concepts.md` and relevant ADRs so the concept doc
     reflects accepted architecture rather than outdated assumptions.
3. **Verify against code:**
   - Inspect relevant domain types, interfaces, schemas, or contracts in
     `apps/`, `libs/`, or `packages/` so examples, state transitions, and
     invariants match actual code.

### Step 2: Confirm Scope Only If Ambiguous

If the concept's boundary or canonical name is unclear (e.g., two terms are used
inconsistently in code), ask a brief clarifying question before writing.
Otherwise, proceed directly to drafting or updating the page.

### Step 3: Write or Update the Concept Page

Create or edit `docs/src/content/docs/concepts/<kebab-case-slug>.md`:

#### Starlight Frontmatter

Include valid YAML frontmatter with `title` and `description` (and preserve any
existing `sidebar` metadata on edits):

```yaml
---
title: '<Canonical Concept Name>'
description:
  '<One-sentence summary of what this concept represents and where it applies.>'
---
```

#### Concept Page Structure

Use this evergreen layout (omit sections that do not apply to a simple concept):

```markdown
<Opening paragraph (2–3 plain-language sentences): define the concept, identify
the primary problem it solves, and state where it lives in the workspace or
system.>

## Core Mental Model

<Explain how the concept works conceptually—key entities, relationships, and
responsibilities. Use a concise PlantUML diagram or a comparison table when it
clarifies boundaries faster than prose.>

## Key Rules and Invariants

- **<Invariant 1>:** <Rule that must always hold true across implementations.>
- **<Invariant 2>:** <Lifecycle, ownership, or consistency rule.>

## Lifecycle / States (If Applicable)

<Document the states and transitions using a compact state diagram or table,
grounded in the actual codebase.>

## How It Maps to the Codebase

- **`<libs/domain-or-package>`:** <Where the core abstraction or types live.>
- **`<apps/service-or-consumer>`:** <How applications or packages interact with
  it.>

## Related Documentation

- **Architecture:**
  [Cross-cutting Concepts](../../arc42/08-crosscutting-concepts/)
- **Decisions:** [ADR-XXXX: <Decision Title>](../../decisions/xxxx-slug/)
- **Glossary:** [Glossary](../../arc42/12-glossary/)
```

Diagrams use fenced `plantuml` code blocks, which the docs site renders through
the local remark plugin. Mermaid is not supported.

Concept pages are served at `/concepts/<slug>/`, so links to other sections
start with `../../` and end with a trailing slash. Links to sibling concepts use
`../<slug>/`.

#### Starlight Writing & Formatting Rules

- Use Starlight callouts purposefully:
  - `:::note` for important conceptual distinctions (e.g., Entity vs. Value
    Object or Internal Library vs. Publishable Package).
  - `:::caution` for subtle invariants or common misconceptions that cause bugs.
- Keep prose timeless: avoid time-bound phrasing like "currently", "recently
  added", or "in the new version".
- No invented details: never fabricate domain rules, status codes, or package
  paths not verified in the repo or confirmed by the user. Mark unconfirmed
  behavior as `TBD`.
- Clean links: match the repository's internal Starlight link format (check
  existing links in `docs/src/content/docs/` for trailing slashes, relative
  paths, and extension rules).

### Step 4: Update Glossary & Navigation

1. **Sync `12-glossary.md`:**
   - If the concept is missing from `12-glossary.md`, add a crisp 1–2 sentence
     definition linking to the new concept page.
   - If it already exists in the glossary, ensure the wording aligns and add a
     link to the concept page.
2. **Check `docs/astro.config.mjs`:**
   - If the Concepts sidebar group uses `autogenerate`, no config edit is
     needed.
   - If it uses a manual `items` array, register the new concept slug in
     alphabetical or logical order.

### Step 5: Verify

- Confirm YAML frontmatter is valid (`title` and `description` properly quoted).
- Confirm the page explains what the concept is without duplicating ADR decision
  logs or step-by-step setup guides.
- Confirm all relative links resolve cleanly and `pnpm --filter docs build` (or
  the repo's Starlight build script) succeeds without broken-link warnings.
