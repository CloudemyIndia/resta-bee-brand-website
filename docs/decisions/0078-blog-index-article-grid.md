# 0078 — Blog index article grid without a featured card

Date: 2026-12-18

## Context

The blog index showed the featured article once in a separate, oversized card and again in the regular listing. After adding custom KOT editorial art, the separate card made that image dominate the page. The user asked to remove the featured card and keep the blog listing, with the other listing cards retaining their existing image placement.

## Decision

- Remove the separate featured article card from `/blog/` and use the chronological article grid as the sole article listing.
- Keep custom article images on article pages and in their regular listing cards, in the existing image position at the top of each card.
- Remove the unused featured-article flag and featured-heading CMS field.

## Rejected

- Keep the featured card and reduce only its image size or padding; the user asked to remove that card.
- Hide the KOT image from the regular listing; the user asked to keep the listing and preserve its image placement.

## Consequences

Every blog article appears once in the chronological grid. The KOT image remains visible on its article page and in its regular listing card. CMS editors no longer choose a separate featured article.

## Verification

Local Astro check, static build verification, and responsive browser checks are recorded in [STATUS](../STATUS.md). No production deployment is implied.
