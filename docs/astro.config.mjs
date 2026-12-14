// @ts-check
import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'
import remarkPlantuml from './src/plugins/remark-plantuml.mjs'

// https://astro.build/config
export default defineConfig({
  // Keep outDir inside the project root. Astro stages image originals in a
  // fallback `.astro/` dir when outDir is outside cwd, which breaks image
  // optimization on a clean cache (e.g. in CI).
  outDir: './dist',
  // Set by the Docs workflow (from actions/configure-pages) when deploying to
  // GitHub Pages, e.g. https://<owner>.github.io and /<repository>.
  // Unset for local development and CI builds.
  site: process.env.DOCS_SITE || undefined,
  base: process.env.DOCS_BASE_PATH || undefined,
  markdown: {
    remarkPlugins: [remarkPlantuml],
  },
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp',
    },
  },
  integrations: [
    starlight({
      title: 'nx-dotnet-monorepo',
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/froko/nx-dotnet-monorepo',
        },
      ],
      sidebar: [
        {
          label: 'Architecture',
          items: [
            {
              label: 'Introduction and Goals',
              link: '/arc42/01-introduction-and-goals',
            },
            {
              label: 'Architecture Constraints',
              link: '/arc42/02-constraints',
            },
            {
              label: 'System Scope and Context',
              link: '/arc42/03-context-and-scope',
            },
            { label: 'Solution Strategy', link: '/arc42/04-solution-strategy' },
            {
              label: 'Building Block View',
              link: '/arc42/05-building-block-view',
            },
            { label: 'Runtime View', link: '/arc42/06-runtime-view' },
            { label: 'Deployment View', link: '/arc42/07-deployment-view' },
            {
              label: 'Cross-cutting Concepts',
              link: '/arc42/08-crosscutting-concepts',
            },
            {
              label: 'Architecture Decisions',
              link: '/arc42/09-architecture-decisions',
            },
            {
              label: 'Quality Requirements',
              link: '/arc42/10-quality-requirements',
            },
            {
              label: 'Risks and Technical Debts',
              link: '/arc42/11-risks-and-technical-debt',
            },
            { label: 'Glossary', link: '/arc42/12-glossary' },
          ],
        },
        {
          label: 'Decisions',
          items: [{ autogenerate: { directory: 'decisions' } }],
        },
        {
          label: 'Concepts',
          items: [{ autogenerate: { directory: 'concepts' } }],
        },
        {
          label: 'Guides',
          items: [{ autogenerate: { directory: 'guides' } }],
        },
        {
          label: 'References',
          items: [{ autogenerate: { directory: 'references' } }],
        },
      ],
    }),
  ],
})
