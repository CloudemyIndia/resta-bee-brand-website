# Pricing page Service and Offer schema

Date: 2026-11-29

## Context

The pricing page publishes RestaBee Core at ₹6,999 per outlet per year. The value was displayed in markup but was not represented in the page's structured data. Google’s [SoftwareApplication structured-data documentation](https://developers.google.com/search/docs/appearance/structured-data/software-app.md.txt) requires an app name, a priced offer, and a genuine review or aggregate rating for its software-app rich result. RestaBee has no approved public rating evidence, as recorded in [decision 0067](0067-google-software-app-schema-eligibility.md).

## Decision

- Keep the pricing page's `WebPage` and visible breadcrumb data.
- Describe the commercial Core subscription as the page's `mainEntity` `Service`, with an `Offer` priced in INR.
- Store the annual single-outlet amount once in the pricing page content as `pricingOptions.coreAnnualPrice`; use that field for both visible price and JSON-LD.
- Do not add `SoftwareApplication` rich-result markup until genuine, approved review or rating evidence is visible on the page.
- Keep the build checks validating the `Service`/`Offer` price against visible price and term, and validate Google's required fields if a `SoftwareApplication` is ever added.

## Rejected

- Adding an app rating or review without source evidence: this would invent proof and leave Google’s required structured data unsupported.
- Emitting the price only as schema data: structured offer terms must match the visible pricing page.

## Consequences

- The price can be edited in the Astro content entry and Pages CMS without duplicating the numerical amount in the page component.
- The pricing offer describes the current published Core price; quote-only add-ons and custom plans remain unpriced in structured data.
- Local build checks do not establish Google's live interpretation. After deployment, use the Rich Results Test and Search Console URL Inspection.
