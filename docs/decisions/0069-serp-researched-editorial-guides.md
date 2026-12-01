# SERP-researched editorial guides

Date: 2026-12-01

## Context

The owner authorized the next three blog articles and asked for keyword-specific SERP research, a competitive content strategy, and Humanizer review. The preserved workbook assigns these targets:

- `/blog/restaurant-gst-bill-format/`: primary `restaurant invoices`; supporting `restaurant bill format`, `gst bill format restaurant`, `restaurant invoice software`, `gst invoice software`.
- `/blog/how-to-switch-restaurant-pos/`: primary `restaurant pos migration`; supporting `changing restaurant pos`, `restaurant pos software`, `restaurant software`.
- `/blog/restaurant-menu-management-guide/`: primary `menu management`; supporting `menu management software`, `restaurant menu management software`, `food menu management system`, `restaurant menu system`.

The GST brief explicitly requires a CA to validate tax examples before publication. The workbook is preserved at `docs/master docs/RestaBee-SEO-Keyword-Page-Map.xlsx`.

## Decision

- Review search results for each keyword cluster before drafting. Treat the observed search results as a snapshot, not a ranking guarantee.
- Build each article around its distinct informational task and add practical review steps that complement, rather than duplicate, existing feature pages and guides.
- For GST invoices, explain the bill layout and fields, distinguish tax invoices from bills of supply, discuss discount and tax-line review, cover thermal receipts and business receipts, and cite current CBIC/FSSAI sources. Use placeholders instead of presenting an unapproved sample as a valid invoice. Require a CA review of GST claims and any numerical examples before release.
- For POS migration, provide an operator-owned migration plan covering contracts and export access, data inventory, menu and role mapping, devices and kitchen routes, staff rehearsal, go/pause criteria, cutover, first-week reconciliation and historical access. Do not imply that RestaBee offers automated import or guaranteed downtime-free migration.
- For menu management, cover item identity, variants, modifiers, price and tax review, availability, outlet ownership, approval and after-publish checks. Keep channel synchronization claims limited to destinations verified for the product.
- Store article copy, SEO fields, source records, FAQs, tables, calls to action and related links in the existing Astro blog collection; use the existing `BlogPosting` and breadcrumb template. Add canonical routes to the sitemap and `llms.txt`.
- Apply the Humanizer review and the project keyword checks. Target at least 0.5% exact primary-phrase density as an editorial check; increase only where natural. Maintain useful article depth without padding.

## SERP evidence and competitive gap

Search results reviewed on 2026-12-01 included:

- GST invoice guides such as [Venditas' restaurant bill format](https://www.venditas.in/guides/restaurant-bill-format), which offers downloadable formats and a sample, and pages that explain invoice fields. The RestaBee guide adds a field-by-field review framework, the distinction between a tax invoice and bill of supply, thermal-print checks and a pre-service validation checklist, with official references.
- POS switch guides from [Maple](https://maple.inc/blog/switching-restaurant-pos), [Trellis](https://trellispos.com/resources/switching-pos-systems/) and [Fleksa](https://fleksa.com/en/blog/how-to-switch-pos-systems-without-losing-a-service-day) that emphasize notice periods, exports, equipment, rehearsal and cutover. The RestaBee guide organizes the decision around restaurant-owned readiness, role-based rehearsal, go/pause criteria and first-week reconciliation without promising migration services.
- Product and support material such as [Petpooja's menu management guide](https://blog.petpooja.com/industry-business-guides/restaurant-menu-management-software-guide/) and [Toast's Menu Manager documentation](https://support.toasttab.com/en/article/Get-Started-with-Menu-Manager?lang=en_US). The RestaBee guide focuses on the whole change lifecycle: record ownership, menu structure, outlet review, publication and verification in order entry, kitchen and billing.

This is a content-quality strategy for competing with the observed results. Search position depends on factors beyond page copy, and the work does not promise to outrank any result.

## Rejected

- Reusing one generic POS article for all three queries: the search intents and practical decisions differ.
- Claiming guaranteed ranking or using unsupported product, migration, compliance or integration capabilities: these would not be supported by the source evidence.
- Publishing GST examples as universal tax advice or a valid invoice template: the applicable treatment depends on the supplier and transaction, and the workbook requires CA validation.
- Rewriting or altering the original keyword workbook: retain it as the research input.

## Consequences

- Keep the GST article's current CBIC references accurate and obtain the required CA review before publication.
- Keep these articles editable through the existing Pages CMS blog mapping. Any additional schema field would require an explicit schema and CMS mapping change.
- Record current implementation and checks in [STATUS](../STATUS.md); the remaining editorial routes stay in [BACKLOG](../BACKLOG.md).
