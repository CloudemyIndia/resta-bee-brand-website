# 0072 Blog discovery from the Astro collection

Date 2026-12-11.

Supersedes the manual blog-entry updates in [0028](0028-llms-txt-site-guide.md) and [0056](0056-blog-setup-and-educational-guides.md). The public discovery URLs and the product and policy copy remain part of the site.

## Decision

Generate blog entries in sitemap.xml and llms.txt from the same Astro collection as the public blog listing. Keep curated non-article entries in source templates. Each build verifies that the collection, article routes, listing, sitemap and discovery links agree.

## Consequences

A native article change updates discovery when the site builds. A source file removed from the collection also disappears from the generated article inventory. This avoids maintaining parallel lists or rewriting discovery files from the CMS.
