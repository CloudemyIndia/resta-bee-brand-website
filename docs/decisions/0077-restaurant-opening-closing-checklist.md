# 0077 — Daily restaurant opening and closing checklist guide

Date: 2026-12-18

## Context

The SEO workbook maps `/blog/restaurant-opening-closing-checklist/` to the primary query `restaurant opening checklist`, with supporting queries for a restaurant opening and closing checklist, closing checklist, and PDF/Excel variants. Its India volume is 210 per month, attributed to a TaskSiddhi report of Google Ads Keyword Planner dated 2026-09-30; the raw export and an organic difficulty score are unavailable. The workbook flags mixed intent and a possible overlap with the staff shift guide. See the preserved [keyword workbook](../research/restabee-next-seo-keyword-map-2026-12-18.xlsx) and the original [master map](../master%20docs/RestaBee-SEO-Keyword-Page-Map.xlsx).

Current search results were reviewed on 2026-12-18 for `restaurant opening checklist India`, `restaurant opening and closing checklist`, and printable checklist variants. The India results include Petpooja's role-based daily opening and closing PDF at position 1 in the captured set, alongside new-restaurant launch guides from HostAir and POSiNext. POSTRON and Sideworks also group recurring tasks by front of house, back of house and manager. FSSAI's official inspection matrices and food-safety guidance were checked for primary references.

## Decision

- Build the route as an indexable, CMS-editable blog article for recurring service routines. Organize the opening and closing tasks by station and responsible role, then add short instructions for owner assignment, exceptions and handover.
- Keep the page distinct from new-business launch, licensing, formal roster scheduling and payroll queries. Keep the staff shift guide focused on rosters and work records; add reciprocal contextual links between the two pages. Link to cash management and menu management only for those adjacent product workflows.
- Use FSSAI's own inspection and guidance pages for food-safety context. Ask operators to follow their approved procedures and local requirements. Do not copy competitor loss, audit, temperature or compliance claims without primary evidence.
- Include practical page content for the PDF and Excel query variants: visitors can print or save this page through their browser, and can transfer task rows to their own sheet. No separate PDF or Excel download is included.
- Keep the existing shared blog template, Astro Content Collection, Pages CMS fields, BlogPosting/breadcrumb data, blog listing, sitemap and `llms.txt` generation. Preserve the prior scope of [decision 0058](0058-blog-images-and-print-checklist.md); this article does not add a custom print-only UI.

## Rejected

- A new-restaurant startup page covering licenses, fit-out, finance or opening-day launch planning: the workbook and current SERP show that as a separate, mixed intent.
- A staff scheduling or payroll tool guide: those workflows are not the scope of this page and do not describe current RestaBee product capabilities.
- Competitor-sourced cost savings, statutory checklists or certification claims without supporting official evidence.

## Consequences

The new article contains a station-by-station restaurant opening and closing checklist, links to the related staff-shift and product guides, and cites official FSSAI references. The primary keyword is checked against the project's editorial density floor; supporting phrases are checked by `scripts/report-blog-keywords.py`. Local build and browser checks are recorded in [STATUS](../STATUS.md). The page is local content and is not deployed by this decision.

## Supersession

This decision adds a researched checklist guide to the editorial route work authorized in [decision 0055](0055-deferred-seo-page-batch.md). It does not change the scope of the other queued routes or [decision 0058](0058-blog-images-and-print-checklist.md).
