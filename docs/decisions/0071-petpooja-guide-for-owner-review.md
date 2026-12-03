# Petpooja guide for owner review

Date: 2026-12-03  
Status: Implemented locally; owner review and deployment pending.  
Supersedes: Decision 0070's publication handling for `/blog/petpooja-alternative/` only.

## Context

Decision 0070 held the Petpooja comparison as a `noindex` draft until a hands-on product comparison and a current localized quote were available. The owner asked to make the guide visible for review like every other blog, then review it before deployment. The current official Petpooja pricing page presents Core, Growth and Scale groupings and notes that localized prices vary by region and currency: [Petpooja official pricing](https://www.petpooja.com/poss/pricing).

## Decision

- Treat the Petpooja guide as a standard blog collection entry in local preview: render its route, blog card, self-canonical, `index,follow` robots metadata, `BlogPosting` and breadcrumb schema, sitemap URL, and `llms.txt` entry.
- Do not maintain a special publication flag or noindex path for this article.
- Keep the article transparent that it compares provider-published information and does not report a hands-on side-by-side test. Avoid quoting a Petpooja INR amount that the checked page does not expose as readable text.
- Keep the changes local. The owner reviews the page before any deployment.

## Rejected

- Keeping the article hidden from the blog listing and discovery files until a hands-on review and quote are obtained. That would prevent the owner from reviewing it as a normal published article.
- Presenting the source-based comparison as hands-on testing or stating a localized price without a current written quote.

## Consequences

- The shared blog schema, listing and article template have one publication path for every article.
- Owner review is the remaining release gate; it does not change the local page's ordinary blog presentation or metadata.
- Current implementation and validation belong in [STATUS](../STATUS.md); remaining owner review belongs in [BACKLOG L8](../BACKLOG.md).
