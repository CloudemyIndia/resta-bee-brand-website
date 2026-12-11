# Regional Core launch pricing

Date: 2026-12-11

Partially supersedes [decision 0062](0062-core-and-custom-pricing-structure.md) for public Core pricing and [decision 0068](0068-pricing-service-offer-schema.md) for the geographic scope of the INR offer.

## Context

The owner supplied international Core and Plus prices and asked for location-based display. The owner then limited this release to INR and USD, deferred Plus pending its inclusions, and requested a launch offer treatment for both markets.

## Decision

- Show India’s annual Core launch offer at ₹6,999 per outlet alongside the struck-through regular annual price of ₹9,999. Apply the India GST note to the launch amount.
- Show international Core rates in USD for one outlet. Show the $480 annual launch offer alongside the struck-through regular annual price of $599. Both views use the annual cadence. Thailand uses the international rates.
- Share the CMS-managed rates between the homepage and pricing route. Detect the market using the existing same-origin Cloudflare trace location field. Default to India on an unavailable or unknown location and let the visitor choose a market for the browser session.
- Keep the structured INR offer at the effective price and scope it to India.
- Preserve the quoted add-ons, multi-outlet and advanced operations scopes from decision 0062. Plus is deferred until its inclusions are decided.

## Rejected alternatives

- A dedicated THB price would exceed the owner’s INR and USD scope.
- Publishing Plus before its inclusions are defined would leave the difference between the packages unspecified.
- Currency conversion would replace the owner’s fixed subscription rates with exchange-rate estimates.
- Browser language is a language preference and can differ from the visitor’s market.

## Consequences

The pricing view works with static hosting. An unavailable location lookup leaves the India rates visible and the market selector available when JavaScript runs. The same-origin trace field should be checked during release verification.
