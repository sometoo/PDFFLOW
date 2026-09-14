# PDFFlow improvement and reapplication review — 2026-09-14

## Decision

The user's AdSense screenshot shows `Needs attention / Low value content`, last updated July 30, 2026, and `ads.txt not found`. Do not resubmit the unchanged site. Resubmit after this improvement is deployed, the live download flows are verified, and the account permits another request. A fixed waiting period or a specific number of articles does not establish approval readiness. Approval and traffic growth remain Google's decisions.

## Implemented locally

- JPG→PDF: small/balanced/high/original settings, bounded input, EXIF orientation, transparent PNG handling, output size and progress. Original image page proportions retained.
- PDF→Word: English default, optional English+Korean, OCR on pages without usable text, forced OCR for mixed pages, cancellation, resource limits, plain editable paragraphs. Tables/columns/images are not reconstructed as original objects.
- Paired English/Korean scanned-PDF-to-Word guide, revised JPG size guide, helpful Home links, accurate tool descriptions. Illustrative examples no longer claim customer outcomes.
- English x-default language links, paired new article language switch, accurate per-article modification date, removal of a single fabricated global sitemap modification date. Existing indexed paths retained.
- OCR download/cache disclosure and Apache license information. PDF.js and React Router updated within current major versions to address reported advisories.

## Evidence

- `npm test`: 31/31 passed after updating the route regression for the two new article URLs.
- `npm run lint`: passed.
- `npm run build`: passed, 48 indexable routes plus 404. Main bundle size warning remains.
- `npm audit --omit=dev --json`: zero reported production vulnerabilities at this check; not a guarantee of security.
- Production-build Edge browser smoke: generated image-only English and Korean PDFs downloaded as DOCX, expected text present in document XML. Text-native PDF still exports. No page errors or POST requests observed in these controlled tests (advertising requests blocked for test isolation).
- JPEG fixture: 756,447 input bytes → 285,636 PDF bytes (~62% smaller). Synthetic fixture only, not a promised compression ratio.
- Browser smoke also covers cancellation, blocked language download followed by successful retry, and absence of retained OCR workers. OCR uses a directly owned native worker with a pinned Tesseract 7.0.0 protocol so initialization failures can be terminated.
- Mobile viewport (390×844): Home, new OCR guide, JPG tool and Word tool have one H1 and no horizontal overflow. Blog JSON-LD paths are normalized to prevent trailing-slash hydration mismatch; the final built smoke has no page errors. This is desktop Edge viewport emulation, not a physical mobile test.
- Public HTTP check: `https://pdfflow.xyz/ads.txt` redirects to www, then returns 200 text/plain; www direct also returns 200. Publisher entry agrees with the site's AdSense script. The account's crawler/status refresh is not verified.

## Release and remaining checks

User approved production deployment on 2026-09-14 ("배포하자"). Release through the existing main-branch Cloudflare Pages integration. Pre-release rollback code baseline: `74c8668`. At preparation time, production serves `/assets/index-BVcI0gSa.js`; keep the previous Pages deployment available. This record is pre-deployment evidence, not proof of a completed release. After push, verify live English/Korean OCR, JPEG compression, old PDF tools, language links, 404, sitemap and ads.txt. OCR engine/model CDN availability matters; first-time downloads require internet. Browser tests here do not establish Safari/iOS compatibility, all document layouts, or real-user accuracy.

In AdSense, confirm the permitted review date and request an ads.txt recheck if offered. Configure the Google-certified consent message in Privacy & messaging for relevant EEA/UK/Swiss advertising; account configuration has not been inspected or changed. In Search Console, submit the sitemap after deployment, inspect the English OCR and JPG guide URLs, and use impressions/queries/CTR over subsequent weeks to choose further improvements. No paid or artificial traffic, automated backlinks or bulk low-value articles are part of this release.

Suggested timing: request review as soon as deployment and live checks pass and the account allows it. Google says review usually takes a few days and can take 2–4 weeks; this is review processing time, not a mandatory delay before resubmission.

## Sources

- https://support.google.com/adsense/answer/12176698?hl=en
- https://support.google.com/adsense/answer/7299563?hl=en
- https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- https://support.google.com/adsense/answer/13554116?hl=en-GB
- https://github.com/mozilla/pdf.js/security/advisories/GHSA-hq66-cqwq-w95j

## Production release evidence — 2026-09-14

- Approved application commit `92703b432ae25aa9022b1a4e3861df665ce5e7aa` pushed to `origin/main` without force. Existing Cloudflare Pages integration published the application.
- Live main asset `/assets/index-Bj-o0Rn2.js` matches local bytes: SHA-256 `4a4ac25cc5d5faaf89384585bd141d149b8751449470a6ae6001f9b4c448863a`.
- Live Korean/English home and OCR guides, JPG/Word tools, merge, robots, sitemap, ads.txt and OCR notices return 200; a nonexistent route returns 404.
- Live Edge downloads: English scan text, Korean scan text, native-text DOCX, JPG compression (756,447 → 285,636 bytes), PDF→JPG ZIP with two JPEG files, and merge with four pages verified. OCR initialization failure/retry and cancellation terminate the worker. Mobile viewport checks and browser page-error assertions pass.
- First live combined smoke failed its blanket no-POST assertion because production injects Cloudflare `/cdn-cgi/rum` performance JSON. Request inspection showed page-load/timing metadata, not document bytes. The script now reports this known endpoint and observed schema separately while retaining the assertion against other POSTs. Advertising is blocked in the synthetic browser test; this does not audit all third-party scripts or establish universal privacy/security guarantees.
- AdSense review submission and account-side ads.txt/consent configuration were not performed. Safari/iOS and complex-layout accuracy remain unverified.

## Reproduce the browser check

Build, serve `dist` at `http://127.0.0.1:4173`, then run `node scripts/browser-conversion-smoke.mjs` with `PLAYWRIGHT_MODULE` set to an installed Playwright package. Uses installed Microsoft Edge and synthetic fixtures only; output is placed in a uniquely named OS temporary directory. OCR tests download engine/language resources from jsDelivr. `SMOKE_ORIGIN` can override the local preview origin.

## Full content review — 2026-09-15 (local, not deployed)

User requested remediation without overoptimization. The rejection notice is a category, not a list of identified pages: the findings below are our verified deficiencies, not a claim to know Google's internal reason or guarantee its next decision.

| Coverage | Review and remediation |
| --- | --- |
| All 14 existing articles (7 topics × 2 languages) | Replaced generic introductions where unhelpful; grounded instructions in actual ordering, duplicate/range handling, output formats and limits. Removed unsupported leakage/security claims and complete-erasure implications. Preserved every slug and original publication date; updated only materially revised articles. |
| All 10 tool guides × 2 languages | Checked against implementation. Clarified PDF/ZIP output choices, fixed rendering settings, mixed-page OCR, metadata field scope, generated dates and document-feature preservation limits. |
| All 10 tool pages × 2 languages | Corrected English/Korean mismatches about links, offline availability, image clarity, extraction, metadata and OCR reading order. No conversion algorithm changes. |
| Home and shared navigation | Replaced mouse-only quick cards with links; keyboard-openable menus, Escape close, accurate pressed/expanded states and one untranslated rotation label fixed. |
| About, editorial, privacy, terms, contact, list pages | Removed blanket testing/unlimited-processing implications. Published actual dated synthetic test examples and scope, disclosed AI assistance and observed Cloudflare performance requests. Contact already provides a real address and document-free reporting instructions; no padding added. |
| Search and advertising markup | Preserved 48 indexed routes and language counterparts. No keyword tags, invented reviews/ratings, new doorway pages, word-count targets, hidden content, bulk new posts or policy-page noindex changes. The global AdSense tag is distinct from the disabled unused AdSlot component. |

Fresh local verification: 31 unit/regression tests, ESLint and production build passed. `scripts/site-quality-smoke.mjs` visited all 48 built routes and checked status, unique titles, H1, language, canonical/alternate targets, internal page links, absence of manufactured ratings and browser errors. Desktop keyboard menus and five mobile viewport pages passed. Production-build compression, English/Korean OCR, native DOCX, cancellation and initialization failure/retry checks passed again. Main bundle size warning remains; this is not a full Core Web Vitals or all-device audit.

Publication of this second content pass still needs approval. Previous deployment evidence above is for September 14, not these local edits. Review submission was not made. Search Console indexing, all ad placements after approval, physical mobile/Safari compatibility and large-document/complex-layout performance are not certified by this review.

Policy sources used for this review: https://support.google.com/adsense/answer/7299563?hl=en and https://developers.google.com/search/docs/fundamentals/creating-helpful-content . These prioritize useful, original, clear content; they do not provide an automatic approval checklist or a required word count.

### Account-side consent message — published 2026-09-15

The user authorized handling the unfamiliar CMP setup. In the AdSense UI, the existing `European regulations message - pdfflow.xyz` was already published (original modification July 8). Its privacy policy URL incorrectly pointed to `http://pdfflow.xyz`. Changed only this site's URL to `https://www.pdfflow.xyz/en/privacy`, enabled the first-screen Do not consent option for all listed European target regions, and disabled this message's revenue-driven consent optimization. English default and the existing additional languages were preserved. Other sites and account-wide vendor settings were not modified.

Published using the Google message builder. The returned list shows this message as Published with modification date September 15, 2026. UI states propagation can take up to one hour; actual geographically targeted visitor delivery is not verified. This account change is separate from the unshipped local site edits above and does not mean AdSense approval or complete legal compliance. No review request was submitted.

### Second release authorization — 2026-09-15

User approved publishing the full content pass ("ㅇㅇ 배포"). The local-only descriptions above record the pre-release state. Deploy the exact verified content via the existing main-branch Pages integration, with `99f4e34` as the prior source rollback baseline. Live route and conversion verification must follow publication; authorization or a Git push alone is not proof of successful production deployment. AdSense review submission remains separate and was not authorized by this deployment request.
