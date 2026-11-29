# Foundational restaurant POS editorial pages

Date: 2026-11-29

## Context

The owner authorized three researched articles from the original SEO keyword map: `/blog/what-is-restaurant-pos/`, `/blog/best-restaurant-pos-software-india/` and `/blog/kot-vs-kds/`. They asked to avoid thin or redundant pages and also requested that the main-navigation label `POS overview` become `Home`, with `About` added to the navigation.

The keyword map assigns different search tasks to each article: a plain-language restaurant POS definition; an evidence-based comparison of POS providers available in India; and a practical comparison of printed KOT tickets with digital kitchen display systems. Existing `/blog/what-is-kot-in-restaurant/` already explains KOT fields and ticket flow, so the new KOT/KDS article needs to add workflow, hardware and decision guidance without reproducing that article's full comparison table.

## Decision

- Use `Home` for the root link and add `/about/` as a main navigation destination in both desktop and mobile menus.
- Build the three articles in the existing Astro blog collection and page template. Keep content, metadata, FAQ data, internal links, section-level research references and sources editable through the existing Pages CMS mapping.
- Keep the POS explainer focused on terminology, restaurant order-to-bill workflow, system components and operator evaluation questions.
- Keep the India comparison dated and evidence-led. Describe each named vendor only from its published product or pricing material, cite those pages, and direct readers to confirm current scope and written quotes. Do not assert an unsupported universal “best” ranking.
- Keep KOT versus KDS focused on output method, workflow, equipment, station fit and hybrid use. The existing KOT guide keeps a brief summary and links to the dedicated comparison rather than duplicating its detailed table.
- Add self-canonical metadata, `BlogPosting` JSON-LD, contextual internal links, sources in the article and in CMS data, plus sitemap and `llms.txt` entries. Preserve the master keyword workbook.
- Keep article depth useful to the assigned query; apply the project's natural-copy and keyword-density checks without padding.

## Rejected

- One generic “restaurant POS features” article covering all three queries: rejected because definition, vendor evaluation and kitchen-ticket/display decisions are separate search intents.
- A vendor ranking unsupported by comparable, current hands-on evidence: rejected in favor of a transparent comparison framework based on dated vendor-published material.
- Repeating the KOT versus KDS comparison table in the existing KOT explainer: rejected to preserve distinct article value and reduce duplication.
- Changing the source keyword workbook or publishing its research gate changes: rejected; retain it as the original input.

## Consequences

- Keep vendor descriptions and prices linked to their primary sources and revisit them when provider pages change.
- Preserve the distinction between KOT's printed kitchen ticket workflow and KDS's digital queue, and link the two guides to each other.
- Update implementation state in [STATUS](../STATUS.md) and keep the remaining editorial routes in [BACKLOG](../BACKLOG.md).
