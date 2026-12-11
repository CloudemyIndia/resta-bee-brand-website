# USD default and automatic India pricing

Date: 2026-12-11

Supersedes the market selector, INR fallback and INR structured offer in [decision 0073](0073-regional-core-launch-pricing.md). The commercial rates remain governed by that decision.

## Context

The owner requested a simpler offer display with USD as the initial currency and INR shown automatically for visitors from India.

## Decision

- Render the USD launch offer by default on the homepage and pricing route. Switch to INR when the same-origin location lookup identifies India.
- Keep USD when location is unavailable, the lookup fails or JavaScript is disabled. Remove the manual selector and session preference.
- Describe the default USD launch amount in the pricing page’s structured offer.

## Rejected alternatives

- Keeping the selector conflicts with the requested automatic display.
- Defaulting to INR when location is unknown conflicts with the requested USD default.

## Consequences

The same-origin country lookup determines whether a visitor sees the India offer. The international offer is visible immediately in the static page.
