# P2 researched editorial guides

Date: 2026-12-03

## Context

The owner authorized the next three blog guides and asked for current SERP review, a plan to compete on the mapped queries, and Humanizer review. The preserved workbook maps:

- `/blog/free-vs-paid-restaurant-billing-software/`: primary `free restaurant billing software`; supporting terms `restaurant billing software free download`, `free restaurant pos software`, `restaurant billing software free`, and `best free restaurant billing software`.
- `/blog/petpooja-alternative/`: primary `petpooja alternative`; supporting terms include `petpooja software price`, `petpooja pos price`, `petpooja software`, and `petpooja billing software price`. The workbook requires a product test and validated pricing before publication.
- `/blog/qr-table-ordering-guide/`: primary `qr code restaurant menu`; supporting terms include `restaurant qr code ordering system`, `qr code menu for restaurants`, `qr menu for restaurants`, `qr ordering`, and `table ordering system`.

The workbook remains unchanged. SERP research was refreshed on 2026-12-03. This is a dated search snapshot, not a promise of ranking position.

## Decision

- Publish the free-versus-paid and QR menu guides after validating their sources, internal links, CMS fields, SEO metadata and keyword coverage.
- Keep the Petpooja alternative guide as a CMS-editable draft with `publish: false`, `noindex,follow`, and no BlogPosting markup. Exclude it from the blog listing, sitemap and `llms.txt` until the workbook's hands-on product and current pricing gates are complete.
- Use the shared Astro blog template, BlogPosting and breadcrumb data for indexable articles. Keep article copy, source links, FAQs, tables, calls to action and related links in the blog content collection and its Pages CMS field map.
- Use the project's editorial density floor of 0.5% exact primary phrase in visible text, covering every mapped supporting term naturally. Never pad an article or promise a search position.

## SERP review and article strategy

### Free restaurant billing software

The observed results include free-software landing pages and plan/pricing pages. Zoho POS is a current official free-tier example: its India page says qualifying businesses billing up to ₹12 lakh per year can use POS for free and lists the plan's user/register limits. The article distinguishes a free-forever tier from a trial, open-source tool and downloadable installer; it gives operators a comparison list for eligibility, terminals/users, support, data access/export and total cost per outlet. It does not call RestaBee free and links readers to the current Core offer and billing feature page.

Sources: [Zoho POS free restaurant plan](https://www.zoho.com/en-in/pos/restaurants/pos-for-all.html), [Zoho restaurant POS pricing](https://www.zoho.com/en-in/pos/restaurants/pricing.html), [RestaBee pricing](https://restabee.com/pricing/).

### Petpooja alternative

The observed results include broad alternative roundups and vendor comparison pages. The strategy is to help an operator compare specific workflows and published modules, then run the same tasks in each product: item/variant setup, table order, kitchen handoff, bill and payment, close-of-shift, roles, and reports. The official Petpooja page organizes capabilities into its Base, Operations Manager and Marketing Manager offerings, with additional modules and regional pricing caveats. Do not copy old or image-only prices as current, or imply a hands-on test has happened.

Because no hands-on product session or current written localized quote was obtained, the comparison remains a reviewable noindex draft. The published copy identifies its source and comparison limits, avoids unsupported superiority claims, and contains no numerical Petpooja price. Set `publish: true` only after the gate in [BACKLOG L8](../BACKLOG.md) is completed and the content is updated.

Sources: [Petpooja official pricing and module matrix](https://www.petpooja.com/poss/pricing), [Petpooja POS overview](https://www.petpooja.com/poss), [Toollers Petpooja alternatives](https://toollers.com/alternatives/petpooja-alternatives/), [F&Bos Petpooja alternatives](https://fandbos.com/guides/petpooja-alternatives).

### QR code restaurant menu

The observed results lean toward QR-menu creation and setup guides. This article gives restaurant operators a decision framework for menu-only QR, order-request QR, and order-plus-payment flows; explains readable mobile menu structure, testing at actual table distance, destination security, accessible alternatives and a staff-reviewed kitchen handoff. It keeps this educational material separate from the dedicated RestaBee Table QR feature page and does not claim that every QR menu accepts or pays for orders.

Sources: [Adobe QR menu setup guide](https://www.adobe.com/express/learn/blog/how-to-make-qr-code-menu), [Canadian Centre for Cyber Security QR-code guidance](https://www.cyber.gc.ca/sites/default/files/itsap00141-security-considerations-qr-codes-v2.pdf), [W3C WCAG 2.2 target-size guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum).

## Rejected

- Publishing the Petpooja comparison as a finished product test without a hands-on session and current localized price evidence.
- Repeating broad “best POS” claims or making an unsupported winner ranking. The observed alternatives pages are competitive content, not proof that RestaBee is better for every outlet.
- Treating a QR scan, menu view, order request and payment as the same product capability.
- Changing the source workbook or targeting keyword density with forced repetitions.

## Consequences

- The free and QR guides are indexable and included in the blog index, sitemap and `llms.txt`.
- The Petpooja draft is excluded from those discovery surfaces until its evidence gate is cleared.
- Keyword counts, source dates, CMS parity, contrast, build evidence and the current local-only state belong in [STATUS](../STATUS.md). Remaining editorial work and the publishing gate belong in [BACKLOG](../BACKLOG.md).
