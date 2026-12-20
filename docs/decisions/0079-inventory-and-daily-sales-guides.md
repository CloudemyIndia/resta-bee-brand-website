# 0079: Restaurant inventory and daily sales report guides

Date: 2026-12-20

## Context

The preserved research workbook assigns separate editorial routes and keyword clusters:

- `/blog/restaurant-inventory-management-guide/`: primary `restaurant inventory management`; supporting `restaurant inventory management excel` and `restaurant inventory count sheet`; similar queries `restaurant stock count sheet template` and `restaurant inventory management excel free download`. The workbook gives 500 India searches per month as historical volume, labels paid-ad competition low (28), and has no India organic difficulty value. It recommends a stocktake workflow and sample sheet.
- `/blog/restaurant-daily-sales-report-template/`: primary `restaurant daily sales report format`; supporting `restaurant daily sales report format in excel` and `restaurant daily sales report template`; similar queries `restaurant daily sales report sample excel` and `restaurant daily sales report template free`. Volume and difficulty are not recorded. The workbook recommends a one-day sales and collections summary with sample data and totals.

The workbook is preserved at [restabee-next-seo-keyword-map-2026-12-18.xlsx](../research/restabee-next-seo-keyword-map-2026-12-18.xlsx). The inventory route must stay separate from `/blog/food-cost-calculator/` (recipe and period cost), the held `/features/restaurant-inventory-management/` route, and the planned food-waste log. The daily sales guide must stay separate from the `/features/restaurant-sales-reports/` product page and `/features/restaurant-cash-management/` drawer workflow.

Search results and competitor pages were checked on 2026-12-20. [Venditas' restaurant inventory spreadsheet guide](https://www.venditas.in/guides/restaurant-inventory-excel) and [Sideworks' count sheet](https://www.sideworks.ai/templates/inventory-count-sheet) use downloadable count rows and variance or par fields. [NCHMCT's Advance Food & Beverage Management I](https://www.nchm.gov.in/sites/default/files/2025-12/Advance%20Food%20%26%20Beverage%20Management%20I.pdf) describes opening stock, receipts, issues, closing stock, par stock and reorder quantities. For the sales query, [F&Bos' daily sales template](https://fandbos.com/templates/daily-sales-report-format) and [restaurant reporting guide](https://fandbos.com/restaurant-reports) separate sales totals, payment methods and adjustments; [Petpooja's revenue tracker](https://blog.petpooja.com/templates-checklist/restaurant-daily-revenue-tracker-template/) covers daily tracking as a related format. Search result ranking and organic difficulty were not independently established by this review.

## Decision

- Build both routes as CMS-backed articles in the existing shared blog template. Give each the keyword cluster above, a unique title/description/canonical, section anchors, FAQs, linked sources and contextual internal links.
- Make the inventory guide a manual stocktake workflow. Explain book closing quantity and physical variance, recounts, movement cut-offs, exception notes and reorder review. Supply a CSV count sheet with illustrative sample rows. Do not describe it as inventory software or claim automated stock, purchasing, recipe deduction or waste tracking.
- Make the daily report guide a one-outlet, one-business-date sales and collections summary. Show an illustrative sample, define net sales for the example, separate payment totals and explain why collections may differ. Supply a CSV template. State that the summary does not replace accounting, GST, settlement or cash-drawer records.
- Keep the CMS data in the existing article fields. The inline download links remain part of editor-controlled article paragraphs; the shared article layout, sitemap and `llms.txt` discovery generation stay in use.
- Use the workbook's India volume only as historical evidence. Do not describe either keyword as an easy win or claim ranking potential from paid-ad competition. Daily sales volume and organic difficulty remain unknown.

## Rejected

- Combining the guides: their search intent, data and operating cadence differ.
- A feature page or inventory automation claim: the inventory feature route remains held and no implementation evidence authorizes those claims.
- An accounting or GST report template: the supplied sales cluster calls for a one-day operational summary, and the template does not establish statutory format or tax treatment.
- Reproducing competitor claims about savings, ideal count frequency or financial outcomes without evidence.

## Consequences

The two guides and CSV templates can be reviewed locally. Keyword density and workbook phrase coverage are checked through `scripts/report-blog-keywords.py`; build assertions verify canonical routes, article schema, links, downloads, sitemap, `llms.txt` and blog listing. Local checks do not establish production publication, indexing, ranking or demand. See [STATUS](../STATUS.md) for the executed verification results.

## Supersession

This decision adds the two user-authorized routes from the researched expansion. It does not reopen the held inventory feature route or authorize the remaining candidate pages.
