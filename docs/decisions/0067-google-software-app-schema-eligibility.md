# Google SoftwareApplication schema eligibility

Date: 2026-11-30

Supersedes the app-schema rationale in [decision 0066](0066-cloudflare-email-and-app-schema.md); decision 0066 continues to govern Cloudflare email handling.

## Context

Google's current [SoftwareApplication structured-data documentation](https://developers.google.com/search/docs/appearance/structured-data/software-app.md.txt) requires an app name, `offers.price`, and either `review` or `aggregateRating` for rich-result eligibility. The current local RestaBee pricing page displays RestaBee Core at ₹6,999 per outlet per year. Project status says customer testimonials and adoption/results evidence have not been approved for publication. The live website could not be inspected in this run because direct requests to its homepage, pricing page and order-management page returned HTTP 403.

## Decision

- Do not emit Google rich-result `SoftwareApplication` markup until RestaBee has a genuine, approved review or rating that is visible on the page and supported by source evidence.
- Keep the supported page, organization, website, contact and breadcrumb schema currently used by the pages.
- If an approved customer review or ratings source is later supplied, add the visible source and accurate app schema together. Include the visible annual offer as `offers.price: 6999` and `offers.priceCurrency: INR`, plus the genuine review or aggregate rating.
- Make the static build gate enforce Google's required properties for any future `SoftwareApplication` object; do not add placeholder review values to silence validation.

## Rejected

- Adding `review` or `aggregateRating` based on an unapproved testimonial, invented score or unsupported review count: rejected because the project has no approved public review evidence.
- Adding only `SoftwareApplication.name` and `offers.price`: rejected for Google rich-result use because the required review or aggregate rating would still be missing and the audit would remain incomplete.
- Treating the absence of a price as the reason to omit the app schema: rejected because the local pricing page publishes a verifiable annual Core offer.

## Consequences

- The current app rich-result count remains zero until review evidence is available; the page's ordinary WebPage and breadcrumb data remain valid.
- Local build verification cannot confirm live Google interpretation. After deployment, use Google's Rich Results Test and Search Console URL Inspection.
- Current verification state is recorded in [STATUS](../STATUS.md).
