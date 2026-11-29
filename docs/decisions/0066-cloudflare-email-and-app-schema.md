# Cloudflare email handling and app schema

Date: 2026-11-29

## Context

The external site audit reported a broken `/cdn-cgi/l/email-protection` URL across pages and invalid `SoftwareApplication` structured data with missing `aggregateRating`, `review` and `offers` fields. The shared footer and demo/contact areas publish `hello@restabee.com` as a public contact address. Cloudflare Email Address Obfuscation rewrites exposed email addresses into links that require its decoding endpoint. The page-level app objects did not have verified offer or review data.

## Decision

- Keep the approved public contact email, and surround visible addresses and `mailto:` links with Cloudflare's `<!--email_off-->` and `<!--/email_off-->` markers. Keep the exception limited to explicitly published contact addresses.
- Remove page-level `SoftwareApplication` objects that lack the facts required for Google's software-app rich result. Preserve accurate `WebPage`, `ContactPage`, `Organization`, `WebSite` and `BreadcrumbList` data where it is supported by each page.
- Add static build assertions so all published `mailto:` links and email text remain inside the markers and the unsupported app schema does not return.

## Rejected

- Inventing prices, offers, reviews or ratings to satisfy a rich-result validator: rejected because they would be unsupported public claims.
- Removing the public contact address: rejected because it is an approved contact channel used by the site.
- Disabling Cloudflare email obfuscation for the entire zone: not selected; the source-level exception is narrower and does not change zone security settings.

## Consequences

- Cloudflare should leave the marked public contact addresses intact. Verify this again against the deployed site; local static output cannot prove edge behavior.
- If Cloudflare still rewrites the marked address, check the active zone's Email Address Obfuscation setting and purge or wait for stale cached HTML before repeating the crawl.
- Google can continue reading the page and organization schemas. No software-app rich result is claimed until complete, verifiable offer and review evidence exists.
- Current local implementation and verification state is recorded in [STATUS](../STATUS.md).

## References

- [Cloudflare Email Address Obfuscation](https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/)
- [Google Search Central: Software app structured data](https://developers.google.com/search/docs/appearance/structured-data/software-app)
