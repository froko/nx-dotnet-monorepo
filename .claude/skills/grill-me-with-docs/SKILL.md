---
name: grill-me-with-docs
description: >-
  Stress-test a feature, architecture proposal, or technical change against
  existing arc42 documentation, Architecture Decision Records (ADRs), concept
  docs, and monorepo code, then write or update the resulting Starlight
  documentation once aligned. Use when designing a system change, evaluating
  trade-offs, resolving architectural ambiguity, or turning an agreed design
  into ADRs, arc42 updates, and concept pages.
---

# Grill Me With Docs (Astro / Starlight Monorepo)

Interrogate a proposed feature, refactor, or architectural decision using the
repository's existing documentation and codebase as ground truth. Only after
alignment is reached, persist the outcome into the Starlight documentation site
without breaking frontmatter, navigation, or existing decisions.

## Repository Map

- **Docs root:** `docs/src/content/docs/`
  - **arc42:** `docs/src/content/docs/arc42/01-introduction-and-goals.md` ..
    `12-glossary.md`
  - **ADRs:** `docs/src/content/docs/decisions/` (e.g., `0001-use-starlight.md`)
  - **Concepts:** `docs/src/content/docs/concepts/`
- **Starlight config:** `docs/astro.config.mjs`
- **Application / library packages:** `apps/*`, `libs/*`, `packages/*`,
  `examples/*`

---

## Workflow

Follow these four phases strictly in order. **Do not modify documentation files
during Phases 1 and 2.**

### Phase 1: Ground in Existing Docs & Code (Silent Read)

Before asking the user any questions, inspect the repo to avoid asking things
already decided:

1. **Locate and read relevant ADRs:**
   - Scan the ADR folder for `Accepted` or `Proposed` records touching the
     domain, stack, data flow, or operational constraints.
   - Note any `Superseded` or `Deprecated` decisions so you do not re-propose
     rejected approaches without new evidence.
2. **Read relevant arc42 chapters:**
   - Check **01 Introduction & Goals** (quality goals, stakeholders) and **02
     Constraints**.
   - Check **04 Solution Strategy**, **05 Building Block View**, **06 Runtime
     View**, **08 Crosscutting Concepts**, **09 Architecture Decisions**, and
     **10 Quality Requirements** as relevant.
   - Check **12 Glossary** for canonical domain terms.
3. **Check Concept docs & affected packages:**
   - Read related pages in `concepts/` to understand existing mental models and
     terminology.
   - Inspect relevant package boundaries, schemas, or configs in `apps/` and
     `packages/` to verify how the system currently behaves.

### Phase 2: Interrogate the Proposal (The Grill)

Present a brief summary of what you found in the existing docs/code (citing
specific ADR numbers or arc42 sections), then challenge the proposal with **3 to
6 high-leverage questions** per round.

Focus questions on:

- **Decision drivers & quality attributes:** Which arc42 quality goal (latency,
  reliability, maintainability, cost, security) does this optimize, and what
  does it sacrifice?
- **Conflicts with existing ADRs:** Does this contradict an `Accepted` ADR? If
  so, what changed to justify superseding it?
- **System boundaries & ownership:** Which monorepo packages own the new state,
  contracts, or failure handling?
- **Failure modes & edge cases:** What happens on partial failure, schema
  evolution, retries, or rollback?
- **Alternatives rejected:** What other options were considered and why were
  they ruled out?
- **Scope & non-goals:** What is explicitly out of scope?

**Rules for Grilling:**

- Never ask questions already answered in `arc42`, `ADRs`, `concepts`, or
  code—cite what you found instead.
- Group related questions cleanly; push back politely when an answer is vague
  ("we'll handle scale later" → ask for concrete targets or failure thresholds).
- Continue until open architectural ambiguities are resolved or explicitly
  marked as deferred risks.

### Phase 3: Propose the Documentation Plan

Before writing files, summarize the agreed design and list the exact file
changes you plan to make across the three doc types:

1. **ADRs (`decisions/`):** Create a new ADR (and update status/links on any
   superseded ADR) if a significant architectural choice or trade-off was made.
2. **arc42 (`arc42/`):** Update only the chapters affected by the change (e.g.,
   Building Block View, Runtime View, Crosscutting Concepts, Architecture
   Decisions index, Risks & Technical Debt, Glossary).
3. **Concepts (`concepts/`):** Create or update a concept page only when
   introducing a reusable domain or system concept that developers need to
   understand independently of a single decision.

Ask for confirmation if the plan involves superseding an existing ADR or
restructuring multiple arc42 chapters.

### Phase 4: Write & Validate Starlight Docs

Write the changes cleanly following Astro/Starlight and architectural
documentation standards:

#### 1. Starlight Frontmatter & Formatting Rules

- Every `.md` or `.mdx` file **must** include valid YAML frontmatter with at
  least `title` and `description`:
  ```yaml
  ---
  title: 'ADR-0014: Event Outbox for Billing Service'
  description:
    'Use a transactional outbox in packages/billing to guarantee at-least-once
    event delivery.'
  ---
  ```
