# Standalone Table QR Ordering feature page

Date: 2026-11-25

## Context

The supplied keyword map lists `/features/qr-code-table-ordering/` as HOLD until guest scanning, ordering and kitchen synchronization are accepted. The owner has now directly authorized creating this standalone page. The implementation evidence in `/Volumes/FilesDrive/Public/RestaBee/resta_bee_pos/src/features/qr-ordering/GuestOrdering.jsx` and `QrWorkspace.jsx` supports a guest menu and order request, staff review, accept/reject actions, table QR creation and management, and kitchen handoff after staff acceptance. The supplied workbook remains preserved with its original gate.

## Decision

- Build `/features/qr-code-table-ordering/` as an indexable, CMS-editable Astro feature page targeting the workbook primary phrase `restaurant qr code ordering system` and its mapped supporting terms.
- Describe requests as pending until staff review. State that accepting sends items into kitchen preparation; do not claim automatic kitchen sending, automatic acceptance or online payment.
- Use the supplied T3 guest-menu screenshot in a phone frame. Label menu records as sample data. Show the supplied QR graphic only as sample QR artwork, explicitly saying it is not a live ordering code.
- Treat Table QR ordering as an optional, separately quoted add-on under [decision 0062](0062-core-and-custom-pricing-structure.md).
- Link the route from the features directory and related table-management content; add it to `sitemap.xml` and `llms.txt`.
- The user’s direct instruction authorizes building the marketing page despite the workbook’s original page-publication hold. This decision does not represent real-restaurant E2E acceptance or production validation.

## Rejected

- Editing the master workbook’s hold or rewriting its historical research: preserve the original research and record the current owner override here.
- Claiming the guest request is a kitchen ticket before staff acceptance, or that payment happens in the QR guest flow: current product source does not support those statements.
- Replacing the genuine guest-menu screenshot with a synthetic UI or presenting sample QR artwork as a usable code.

## Consequences

- The page and its CMS schema, directory links, SEO audit, sitemap and LLM guide must remain aligned.
- Production readiness still depends on real-restaurant end-to-end acceptance, which is tracked separately in [STATUS](../STATUS.md).
- The educational QR guide remains a separate future article and must keep its own research intent.
