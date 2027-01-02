# Compliance status

> This describes the previous design, replaced in January 2027. The new site has not been through the same audit.

As of December 31, 2026, for the deployed site. This is a technical review. It does not certify legal compliance. Details and evidence are in [WEBSITE_AUDIT.md](WEBSITE_AUDIT.md).

| Area | Status | Summary |
| --- | --- | --- |
| Accessibility (WCAG 2.2 AA target) | PARTIAL | No known failures after automated, scripted keyboard, and contrast checks. Not tested with a real screen reader or by disabled users |
| Security | PARTIAL | HTTPS and HSTS verified live. CSP and referrer policy added. Some headers are impossible on GitHub Pages, and `www` has a certificate error |
| Privacy | NEEDS REVIEW | No cookies, storage, analytics, or third-party requests found. The privacy notice needs the owner's confirmation |
| SEO | PARTIAL | Metadata, sitemap, robots, headings, and links verified. Structured data still needs Google's Rich Results Test |
| Performance | PARTIAL | Lab LCP and CLS meet targets. INP needs data from real visitors |
| Responsive design | PASS | No overflow at seven sizes from 320 to 1920 px, or at 200% text size. Tested by emulation |
| Browser compatibility | PARTIAL | Chromium, Firefox, and WebKit engines pass. Not tested on physical iPhones or Android phones |
| Functionality | PARTIAL | The form works through the visitor's email app. No real message was sent |
| Infrastructure | PARTIAL | Deployment excludes internal files, verified live. No uptime monitoring was found |

## Requirements and recommendations

| Topic | Position |
| --- | --- |
| FTC Act: truthful claims | Required. Two unsupported claims changed; the rest need the owner's confirmation |
| ADA | Can apply to business websites. WCAG AA is the usual benchmark, not a guarantee |
| CAN-SPAM | NOT APPLICABLE to replying to inquiries. Applies if marketing email starts |
| Cookie consent | NOT APPLICABLE. No cookies or trackers were found, so there is no banner |
| COPPA | Appears NOT APPLICABLE. The site is aimed at business owners |
| GDPR, UK GDPR, state privacy laws | NEEDS REVIEW |
| PCI DSS, refunds, shipping, checkout | NOT APPLICABLE. No payments on the site |
| Terms of Service page | Recommended only if online sales or accounts are added |
| Accessibility statement | Recommended practice. Added |
