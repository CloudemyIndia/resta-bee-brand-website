# Core and custom pricing structure

Date: 2026-11-25

Supersedes the public package and inclusion wording in [decision 0032](0032-homepage-copy-and-cms-migration.md) where it conflicts with this plan. The original public pricing DOCX and SEO workbook remain preserved as source inputs; they are not edited in place.

## Context

The prior local revision removed all public prices and presented only custom proposals. The owner wants an affordable, clear starting point while keeping multi-outlet and optional module pricing flexible by restaurant and location. The original public price of ₹6,999 per year for a single outlet remains the accepted Core starting amount.

## Decision

- Publish **RestaBee Core at ₹6,999 per outlet per year for one outlet**. The existing public pricing document states this amount is the complete payable subscription amount, with no GST added separately; retain that treatment unless the owner changes it.
- List the Core scope clearly: cloud POS billing/order entry, KOT, table and floor management, cash shifts and drawer movements, outlet menu management, offers and coupons, split bills, restaurant GST billing, menu item tax profiles, reports, basic inventory, user roles/access, unlimited users and terminals, and online onboarding/training.
- State that on-site installation or training is also available and quoted separately according to location and visit requirements.
- State that call and WhatsApp support is available 10:00 am–10:00 pm IST.
- State supported platforms as Web, Android, iOS, Mac and Windows.
- Keep **Kitchen Display System (KDS)** and **Table QR ordering** as optional add-ons. Publish no add-on amounts until approved; direct readers to request a quote.
- Quote multi-outlet setups individually. The scope may include central menu management and outlet-level access and reporting.
- Quote advanced operations separately, including advanced inventory, recipe management, and waste/loss inventory tracking. Basic inventory belongs in Core.
- Homepage pricing is a concise summary of Core, add-ons and custom options; `/pricing/` is the complete plan page. Remove blanket statements that all features are included in every subscription.
- Treat offers/coupons and other discussed capabilities as available for onboarding, per the owner's explicit instruction, even if implementation is being finalized before customer onboarding.

## Rejected

- **Quote-only public pricing:** rejected because it hides the entry price and the Core scope from single-outlet restaurants.
- **Feature-tier bundles modeled on Petpooja:** rejected because the owner wants one affordable Core plan, paid KDS/QR add-ons, and custom quotes for multi-outlet or advanced operation needs.
- **Unapproved add-on amounts or multi-outlet rates:** rejected; no rates were provided.
- **The blanket “every subscription includes all released standard features” statement:** rejected because KDS and Table QR are separately quoted options.

## Consequences

- Keep package copy, FAQ answers, and homepage price summaries aligned with this decision.
- Astro content and Pages CMS fields must expose the Core inclusions, add-ons, custom scopes, supported devices, onboarding/support terms, and related FAQ copy without requiring layout edits.
- Preserve the original pricing DOCX and keyword workbook as source inputs. This decision governs the current public package design.
- Revisit all amounts and availability statements before changing the approved offer.
