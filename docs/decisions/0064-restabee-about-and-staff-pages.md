# RestaBee About and staff management pages

Date: 2026-11-29

## Context

The SEO workbook maps `/about/` to the RestaBee brand query and maps `/features/restaurant-staff-management/` to `restaurant staff management software`. The original feature map marks staff management HOLD because it bundles scheduling and attendance ideas that were not present in the product. The owner confirmed that staff management is already available and authorized a product page. Current POS source supports staff invitations, role and outlet assignments, permission policies and assignment history. It does not establish attendance, leave, payroll or roster scheduling.

The owner also asked that `/about/` identify Cloudemy as the company behind RestaBee. Cloudemy's official About page describes Cloudemy Digital Technologies Pvt. Ltd., its Lucknow base, development work beginning in 2018 and company registration in 2025: <https://cloudemy.in/about/>. The owner confirms Cloudemy owns RestaBee.

## Decision

- Build `/features/restaurant-staff-management/` around supported accounts, staff invitations, roles, outlet assignment, action permissions and access history. Be explicit that attendance, leave, shift rosters and payroll are separate workforce workflows. Do not use those absent capabilities as product claims.
- Build `/about/` as a RestaBee product/company page. Identify RestaBee as a product of Cloudemy Digital Technologies Pvt. Ltd. and keep company background limited to facts supported by Cloudemy's official site or the owner's confirmation.
- Keep both pages in the Astro marketing-pages content collection and Pages CMS editor model; link staff management from the Features directory and shared footer, and About from the shared footer.
- Hold `/solutions/restaurant-pos/` and `/book-demo/` at the owner's direction.
- Hold remaining P2 feature routes (`/features/restaurant-customer-records/`, `/features/restaurant-reservation-records/`, `/features/restaurant-inventory-management/`) while blog work becomes the active page queue.
- Work through the P1 and P2 blog routes listed in [BACKLOG L5](../BACKLOG.md). Keep previous user decisions for the QR feature and staff feature as explicit exceptions to original workbook HOLD states.

## Rejected

- A generic staff-scheduling page built from the workbook outline: rejected because the available product evidence supports staff accounts and permissions, not a rota/attendance product.
- Building `/solutions/restaurant-pos/` or `/book-demo/` now: deferred by the owner; the existing homepage demo form and current solution pages remain available.
- Building the remaining P2 feature pages before the blog queue: deferred by the owner.

## Consequences

- Staff management copy must remain distinct from the restaurant staff shift-management educational guide.
- The About page must not add unsupported company metrics, client outcomes, or trust claims.
- Update `docs/STATUS.md` after route verification and keep future work in `docs/BACKLOG.md`.
