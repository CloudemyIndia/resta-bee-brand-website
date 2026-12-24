# 0080: POS hardware checklist and food waste log guides

Date: 2026-12-25

## Context

The preserved [SEO research workbook](../research/restabee-next-seo-keyword-map-2026-12-18.xlsx) assigns two separate routes:

- `/blog/restaurant-pos-hardware-checklist/`: primary `restaurant pos hardware checklist`; supporting `restaurant pos hardware` and `restaurant pos hardware systems`; related queries `KOT printer for restaurant` and `restaurant billing machine setup`. Search volume and organic difficulty are unavailable. The workbook records commercial-investigation intent and recommends a device/printer decision tree, station test and acceptance checklist. Its overlap sheet shows two shared results out of ten for the restaurant POS buying checklist query, and no shared results in the captured hardware/KOT workflow comparison.
- `/blog/restaurant-food-waste-log-template/`: primary `restaurant food waste log template`; supporting `food waste log template restaurant` and `restaurant food waste log`; related queries `kitchen waste sheet template` and `daily food wastage tracker`. Search volume and organic difficulty are unavailable. The workbook records template/informational intent. Exact template SERPs return logs and tools; broader food-waste SERPs mix templates, software and general articles. Its planned scope is waste capture by reason, stage, unit and owner, with a weekly review example.

Search results and competing pages were checked on 2026-12-25. POSiNext, RasoeeCloud and F&Bos structure their hardware guidance by terminal, receipt printer, kitchen printer/display, payment point, network and go-live testing. Their device-specific compatibility, size, price and outage claims are not treated as universal. The [US EPA restaurant guidance](https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P100PAY9.TXT) describes recording what is discarded, how much and why; its current [assessment resource page](https://www.epa.gov/sustainable-management-food/resources-assessing-wasted-food) lists tracking tools. The [WRI FLW Standard](https://www.wri.org/research/food-loss-and-waste-accounting-and-reporting-standard) supports defining scope and consistent measurement. Venditas and Restaurant Daily offer waste logs with item, quantity, reason and export fields. No country-level query volume or organic difficulty was confirmed for either workbook cluster.

## Decision

- Build both routes as CMS-backed editorial articles in the shared blog collection and template. Keep their primary and supporting keyword sets separate and preserve the workbook’s stated evidence gaps.
- Make the hardware checklist about physical setup: station mapping, exact model and connection confirmation, receipt and KOT testing, acceptance checks and handover. Provide an editable CSV device register. Keep the broader POS/vendor purchase decision on `/blog/restaurant-pos-buying-checklist/` and the KOT workflow on `/blog/what-is-kot-in-restaurant/`. Do not prescribe universal models, paper widths, operating systems, prices, support or offline behavior.
- Make the food waste guide about manual event capture and review. Define the outlet’s scope, stage, reason, quantity, unit and reviewer; distinguish discarded food from surplus tracked for reuse or redistribution. Provide an editable CSV with clearly illustrative sample rows. Keep inventory counts on `/blog/restaurant-inventory-management-guide/` and recipe/period costing on `/blog/food-cost-calculator/`. Do not claim automatic waste recording, guaranteed reduction, benchmark targets or statutory compliance.
- Keep content in existing blog collection fields. Use inline CMS-editable download links and let the existing build-generated blog listing, sitemap and `llms.txt` include both routes.

## Rejected

- Repeating the general POS buying guide’s vendor and software evaluation, or the KOT article’s ticket workflow.
- Treating hardware claims from one vendor as compatible with every POS or exact device model.
- Combining the waste log with stock counts or food cost calculations.
- Adding legal or jurisdiction-specific disposal guidance without a verified local source.
- Claiming demand or ranking opportunity from absent volume and difficulty data.

## Consequences

The pages and CSVs can be reviewed locally. `scripts/report-blog-keywords.py` checks primary phrase density and workbook phrase coverage. Build checks verify indexability, schema, source links, internal links, downloads, blog listing, sitemap and `llms.txt`. Local checks do not establish production publication, rankings or search demand. Executed results are recorded in [STATUS](../STATUS.md).

## Supersession

This decision builds the two next authorized workbook candidates after [decision 0079](0079-inventory-and-daily-sales-guides.md). It leaves the kitchen prep sheet candidate in the backlog and does not reopen any held feature route.
