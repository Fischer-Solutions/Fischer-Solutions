# Website audit: fischersolutions.nx.kg

> This describes the previous design, replaced in January 2027. The new site has not been through the same audit.

Audit date: December 31, 2026. The changes were deployed the same day.

Statuses: **PASS** verified · **FAIL** confirmed issue · **PARTIAL** some verification missing · **NOT APPLICABLE** · **NEEDS REVIEW** needs the owner or a lawyer.

## What was inspected

A static site: hand-written HTML, one stylesheet, one script. No framework, backend, database, accounts, uploads, payments, package dependencies, or build step. It is hosted on GitHub Pages and deployed by `.github/workflows/deploy.yml` on every push to `main`.

Behaviour that had to be preserved: navigation, mobile menu, package links that preselect the form, form validation, no-JavaScript fallback, reduced-motion support, and the visual design.

## Problems found and fixed

| # | Severity | Problem | Fix |
| --- | --- | --- | --- |
| 1 | Critical | The contact form could not deliver. `formsubmit.co` stopped resolving; the registry shows it on `client hold`, last changed December 30, 2026 | The form now opens the visitor's email app with the message filled in, with copy, email, and phone alternatives. A form service can be configured later |
| 2 | High | Visitor details would go to whoever next controls the FormSubmit domain | All FormSubmit code removed |
| 3 | High | The introduction in the dark "No page builder" section used dark grey on navy and was close to unreadable. Automated scans missed it | Light text colour applied |
| 4 | High | No privacy information, although the site collects contact details | `/privacy/` added, limited to verified facts |
| 5 | Medium | "Most popular" label on Growth with no evidence supplied | Changed to "Recommended" |
| 6 | Medium | "Redesigns are one of my most common projects" was unsupported by the two published projects | Now "one of the four services I offer" |
| 7 | Medium | No Content Security Policy or referrer policy | Both added by `<meta>` tag; inline styles moved to classes so they stay blocked |
| 8 | Medium | Form field borders had 1.7:1 contrast (3:1 needed) and placeholder text 3.6:1 (4.5:1 needed) | About 3.9:1 and 5.1:1 |
| 9 | Medium | Keyboard focus was invisible on the dark Growth card button | Light outline |
| 10 | Medium | The seal and code cursor moved forever with no way to pause them (WCAG 2.2.2) | Both stop within five seconds |
| 11 | Medium | `robots.txt` blocked `/thank-you/`, so search engines could not see its `noindex` | Block removed |
| 12 | Medium | Structured data called the business a website, gave "$300+" as a fixed price, and omitted the address on two pages | Corrected, using facts already on the site |
| 13 | Medium | On phones and small tablets, no header navigation without JavaScript | Plain links are shown |
| 14 | Medium | A form service replying with an ordinary web page counted as "message sent" | Success now needs a JSON reply |
| 15 | Low | Garbled characters in the stylesheet; one appeared in captions | Corrected |
| 16 | Low | Content labels as small as 9 px; form text under 16 px makes iPhones zoom in | Content labels are at least 11 px, form text 16 px. Decorative artwork unchanged |
| 17 | Low | Case-study images were requested too small for wide screens | Image sizes corrected |
| 18 | Low | Heading levels on Services; package names were not headings | Corrected |
| 19 | Low | Footer links were short touch targets and did not announce new tabs | Taller links and hidden text |
| 20 | Low | The seal covered text on the ID card | Text wraps clear of it |
| 21 | Low | README and original brand files were published on the live site | Excluded from the deploy |
| 22 | Low | Font licence text was missing | `assets/fonts/OFL.txt` added |
| 23 | Low | README said this was not a git repository and described the old form | Updated |

## Unresolved

| Item | Status | Why |
| --- | --- | --- |
| Direct form delivery | NEEDS REVIEW | Needs the owner to choose a service and create an account |
| `https://www.fischersolutions.nx.kg/` shows a certificate error | FAIL | Needs a DNS or GitHub Pages settings change |
| `X-Content-Type-Options`, `Permissions-Policy`, and `frame-ancestors` | FAIL | GitHub Pages cannot send custom headers and `<meta>` cannot set these. A proxy or different host would be needed. Risk is low: there is no login or payment to hijack |
| DMARC policy is `p=none` | NEEDS REVIEW | Spoofed email is reported but not blocked. Confirm legitimate mail passes before tightening |
| Lawn care site showed "Couldn't load services right now" | NEEDS REVIEW | Seen once, in a browser that blocks some requests. The case study says pricing is shown there, so check it |
| Cache lifetime is 10 minutes | PARTIAL | Fixed by GitHub Pages |
| GitHub Actions are pinned to version tags, not commits | NEEDS REVIEW | Optional hardening. All three are official GitHub actions |

## Evidence

| Check | Result |
| --- | --- |
| Nu HTML Checker (the W3C validator engine), 9 pages and the stylesheet | PASS. No errors. It printed CSP notices because it read local files; browsers reported no CSP violations |
| axe-core, 9 pages at 7 sizes from 320×640 to 1920×1080, including landscape | PASS. 0 violations. Contrast on patterned backgrounds was calculated separately |
| Overflow, duplicate IDs, console errors at the same sizes | PASS |
| WCAG text spacing and 200% text size, 8 pages | PASS. No clipping |
| Scripted keyboard walk, menu focus trap, Escape, form errors | PASS in Chromium and Firefox. Visible focus was not asserted in WebKit |
| Form: email mode, HTML-injection attempt, and a simulated service (success, rejection, HTML reply, error 500) | PASS in Chromium, Firefox, WebKit |
| Opening the email app from Safari | PARTIAL. The Windows WebKit test build cannot open email links: it loads the home page instead, and does the same with ordinary email links. Check on a real iPhone or Mac |
| Real email sent from the form | Not tested |
| Cookies, browser storage, third-party requests | PASS. None, 9 pages |
| Internal links and anchors | PASS |
| Lighthouse mobile, local server: Home / Work / Contact | Performance 97 / 97 / 96; accessibility, best practices, and SEO 100. LCP 1.8 / 1.9 / 1.7 s, CLS 0 |
| INP | PARTIAL. Needs real visitor data. Total blocking time was 170–210 ms |
| JSON-LD | PARTIAL. Valid JSON, reviewed by hand. Not run through Google's Rich Results Test |
| Live site: HTTP to HTTPS redirect, HSTS, custom 404, certificate to February 21, 2027 | PASS |
| Deploy file selection | PASS. Live site returns 404 for the README, audit files, and `brand-assets/` |
| Secrets in git history | No matches in a pattern search |
| Dependency vulnerabilities, unit and integration tests | NOT APPLICABLE. The project has none |

## Legal points for human review

These are observations, not legal advice.

1. **Relationship to Fischer & Lewis Lawn Care.** The business shares the owner's surname, while the site describes it as a client that "trusted me". If the owner or family has a stake in it, FTC guidance on material connections suggests saying so.
2. **Claims to confirm.** Reply within one business day, delivery times, package contents, "content management included", and "most of the businesses I work with are a short drive away".
3. **Contracts.** Nothing is sold on the site, so refund, cancellation, and shipping pages were not added. Written quotes should cover payment, revisions, cancellation, ownership, and care-plan renewal. Ask a lawyer who should be the contracting party.
4. **Privacy notice.** Confirm it is accurate, including the ImprovMX statement, which comes from public DNS records. Decide how long inquiries are kept; the notice does not say, because no policy was provided.
5. **Privacy laws.** Whether GDPR, UK GDPR, or state privacy laws apply depends on the clients and data handled.
6. **Permissions.** Confirm both clients agreed to the use of their names and screenshots, and that photos in them are licensed.
7. **Business registration.** Confirm whether "Fischer Solutions" needs an assumed-name filing in Indiana.
