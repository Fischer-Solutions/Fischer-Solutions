# Fischer Solutions — fischersolutions.nx.kg

The hand-coded website for **Fischer Solutions**, the one-person web studio of Michael Fischer in Whitestown, Indiana.

Five main pages, two legal pages, one hand-written stylesheet, one small vanilla JavaScript file. No frameworks, no libraries, no page builders, no build step. Every file in this folder is exactly what the browser runs.

---

## Page map

| URL | File | What it is |
| --- | --- | --- |
| `/` | `index.html` | Home — hero, selected work, services preview, why hand-coded, process, pricing teaser, about teaser, FAQ |
| `/services/` | `services/index.html` | Services and pricing — four service rows, Starter / Growth / Premium packages, process, FAQ |
| `/work/` | `work/index.html` | Case studies for True Barbers and Fischer & Lewis Lawn Care |
| `/about/` | `about/index.html` | Michael's story, working principles, toolkit, service area, typographic ID card |
| `/contact/` | `contact/index.html` | Contact details, project form, "what happens next" |
| `/privacy/` | `privacy/index.html` | Privacy notice |
| `/accessibility/` | `accessibility/index.html` | Accessibility statement |
| `/thank-you/` | `thank-you/index.html` | Confirmation page, used only when a form service is configured (excluded from search engines) |
| any missing URL | `404.html` | Custom "page not found" page |

Support files: `sitemap.xml`, `robots.txt`, `site.webmanifest`, `favicon.ico`, `apple-touch-icon.png`, `CNAME`, and the `assets/` folder.

```
/
├─ index.html                  Home
├─ services/index.html         Services & pricing
├─ work/index.html             Case studies
├─ about/index.html            About Michael
├─ contact/index.html          Contact form
├─ privacy/index.html          Privacy notice
├─ accessibility/index.html    Accessibility statement
├─ thank-you/index.html        Post-submit confirmation
├─ 404.html                    Custom 404
├─ CNAME                       fischersolutions.nx.kg
├─ robots.txt
├─ sitemap.xml
├─ site.webmanifest
├─ favicon.ico
├─ apple-touch-icon.png
├─ brand-assets/               Original logo files and export masters (not used by the site)
└─ assets/
   ├─ css/styles.css           The only stylesheet (~77 KB, hand-written)
   ├─ js/main.js               The only script (~14 KB, hand-written)
   ├─ fonts/                   Self-hosted Archivo + Instrument Serif Italic (WOFF2)
   └─ img/
      ├─ brand/                Logos, monograms, seal, favicons
      ├─ og/                   1200×630 social share images (one per main page)
      └─ work/                 Real screenshots of the two live projects (WebP)
```

Folder-per-page URLs (`/services/` instead of `/services.html`) keep links clean and match how GitHub Pages serves this layout. The 404 page is the one exception: GitHub Pages serves `404.html` for missing URLs at **any** depth, so that page uses root-relative paths (`/assets/...`, `/services/`). Every other page uses relative paths so the site also works if you ever host it in a subfolder.

---

## Preview locally

From this folder:

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Then open <http://127.0.0.1:4173/>. (Any static file server works. Opening `index.html` directly from disk mostly works, but folder links such as `services/` only resolve correctly through a server.)

Quick things to try:

- `http://127.0.0.1:4173/contact/?package=growth` — the "Growth — $200" package is preselected. Supported values: `starter`, `growth`, `premium`, `redesign`, `care`, `local-search`, `notsure`. The Services page buttons and links already use these.
- Resize below 1020 px for the mobile menu (keyboard: Tab, Shift+Tab, Esc).
- `http://127.0.0.1:4173/404.html` — preview the 404 page.
- Submit the form with an empty name/email/message to see validation. A valid submission opens your email app with the message filled in.

---

## Deploying to GitHub Pages

**Pushing to `main` publishes the site.** `.github/workflows/deploy.yml` runs on every push to `main` and can also be started by hand from the Actions tab. It publishes everything in the repository except `*.md` files, `.git*`, and `brand-assets/`.

After a deploy, check that the pages load over HTTPS, that `/this-does-not-exist` shows the custom 404, and that `/contact/` works. To undo a bad deploy, revert the commit and push.

The custom domain is set in *Settings → Pages* (with **Enforce HTTPS** on) and in `CNAME`.

### After launch

- Resubmit `sitemap.xml` in Google Search Console (and Bing Webmaster Tools) for `fischersolutions.nx.kg`.
- Optional: add the `ProfessionalService` / `Person` details to a Google Business Profile if you create one later. Nothing here creates one.
- Test the social preview with a debugger (Facebook Sharing Debugger, LinkedIn Post Inspector) using any page URL — the OG images are `assets/img/og/home.png`, `services.png`, `work.png`, `about.png`, `contact.png`.

---

## Contact form

The form used to send through FormSubmit. On December 30, 2026 the registrar placed `formsubmit.co` on hold and the domain stopped resolving, so every submission failed. The form no longer uses it.

**Now:** the button validates the form, then opens the visitor's own email app with the message filled in. The page also offers a "Copy the message" button, the email address, and the phone number. Without JavaScript, the browser does the same through a `mailto:` form action.

**To send messages directly again**, choose a form service, create your own account, and then:

1. In `contact/index.html`, set `data-endpoint` to the service's JSON endpoint, and `data-access-key` if it uses a public key. Never put a secret key in this file.
2. In the same file's `Content-Security-Policy` tag, add the service's origin after `connect-src 'self'`.
3. Change the button label and the privacy line under it, and update `privacy/index.html` to name the service.
4. Check the field names the service expects against `payload` in `assets/js/main.js`.
5. Send a real test message and confirm that it arrives.

With an endpoint set, the script posts JSON with a 20-second timeout, goes to `/thank-you/` only after a JSON success reply, and otherwise shows an error with an email link. The hidden `_honey` field discards simple bots.

---

## Before you announce it — please review these

These are the judgment calls and placeholders written during the build that only you can confirm.

### Copy and business claims

- **Timelines** shown on the Services page and FAQ: *Starter ≈ 1 week, Growth 2–3 weeks, Premium timeline set after scope.* Adjust if your real turnaround differs.
- **Reply time:** the site promises a reply "usually within one business day." Change it everywhere (`index.html`, `contact/index.html`, `thank-you/index.html`) if that's not realistic during school weeks.
- **Package inclusions and prices:** Starter $150, Growth $200 (marked "Recommended"), Premium $300+ follow the prices on your previous site. Check the exact bullet lists on `/services/` and the pricing teaser on `/` match what you actually deliver (page counts, revision rounds, delivery window, "written quote before any work begins").
- **Hosting & care and local search setup** are described as quoted separately. No monthly price is stated anywhere. Add one only if you have decided on it.
- **Student / local discounts** are not mentioned anywhere. Add a line if you offer them.
- **"How I got started" story** on `/about/` is written in general terms ("small experiments turned into a fascination…"). If any detail is off — how you actually learned, what your first paid project was — edit that section; it's your story. No ages, grades, or school names are stated beyond "teen developer."
- **True Barbers case study** uses only public facts visible on the live site (family-owned, Carmel, Indiana, 20+ years in business, the services listed, barbers, hours, booking). No performance numbers, traffic figures, or conversion claims are made.
- **Fischer & Lewis Lawn Care case study** describes only what is visible on the live site (the "under two minutes" booking message, mowing, edging, cleanup, email confirmations). No invented metrics.
- **No testimonials, reviews, star ratings, social media profiles, or street address** appear anywhere. Fischer Solutions stays a service-area business based in Whitestown — that's deliberate.

### Links

- **True Barbers:** `https://truebarbers.fischersolutions.nx.kg` (verified live, June 2026 build).
- **Fischer & Lewis Lawn Care:** `https://fischerlewislawncare.gt.tc/` is linked everywhere because it was the working URL at build time. The site was also reachable at a `.rf.gd` address; that address was returning errors during the build and is **intentionally not linked**. If the project moves to a permanent custom domain, search all files for `fischerlewislawncare.gt.tc` and update the five places it appears (header/footer social links and case-study links in `index.html`, `work/index.html`, and the footers of every page).
- Both project sites are third-party properties; if either goes offline, remove its footer "social" link rather than leaving a dead link.

### Facts to keep current

- Email: `contact@fischersolutions.nx.kg` · Phone: `317-758-8631` (`tel:+13177588631`) · Domain: `https://fischersolutions.nx.kg`
- If the phone number or email changes, update the header/footer/contact blocks on all nine HTML files, the JSON-LD blocks, and the form `action` and `EMAIL` in `assets/js/main.js`.
- `sitemap.xml` uses `lastmod` of `2026-12-31`; update it when you make meaningful changes.

---

## Design and code notes

- **Visual direction:** "editorial blueprint" — warm paper `#F4EFE5`, ink navy `#0B1424`, electric magenta `#F000D8` used sparingly, Archivo for display/body, Instrument Serif Italic for accents, system monospace for labels. Thin 64 px blueprint grid lines on paper and ink sections, numbered sections, a code-window hero motif, and a typographic ID card instead of a stock photo.
- **Themes:** colours and type scale are CSS custom properties at the top of `assets/css/styles.css` (`:root`). Change them there first.
- **Fonts:** `assets/fonts/archivo-latin-var.woff2` (variable weight) and `instrument-serif-italic-latin.woff2` are self-hosted, preloaded on every page, and declared with `@font-face` + `font-display: swap`. Both families are published under the SIL Open Font License 1.1 via Google Fonts. System fonts are the fallback. No requests go to Google Fonts at runtime.
- **JavaScript** (`assets/js/main.js`) does only five things: year stamps, header scroll state, accessible mobile menu (focus moves into the menu, focus trap across toggle + menu, Esc closes and returns focus, `inert` on main/footer while open, closes on resize past 1020 px), IntersectionObserver reveal animations, and the contact form. An inline script in each page's `<head>` adds a `js` class so reveal animations only hide content when JavaScript is available.
- **Reduced motion:** `prefers-reduced-motion: reduce` removes reveal hiding, the seal animation, smooth scrolling, and transitions. Verified with emulated reduced motion.
- **Accessibility:** skip link, one `h1` per page, landmark elements, visible `:focus-visible` outlines, labelled form fields with `aria-invalid` / `aria-describedby` error wiring, `aria-expanded` menu toggle, descriptive image alt text, decorative images use empty `alt`. The local map on `/about/` is a decorative schematic (`aria-hidden`), with the same information written as a list.
- **Logos:** recovered from the original brand files — the mark itself was not redrawn. Backups and export masters live in `brand-assets/`, which the site does not reference.
- **Social share images** in `assets/img/og/` are 1200×630 PNGs with the page headline and logo baked in. If you change an H1 on a main page and want the share image to match, regenerate that PNG (the generator script was a temporary build tool and is not included in this folder).
- **JSON-LD:** `ProfessionalService` + `Person` on Home and About, `OfferCatalog` on Home and Services, `CollectionPage` + `ItemList` on Work, `AboutPage` and `ContactPage` on their pages. All use the domain and contact details above.
- **`robots.txt`** allows everything and points to the sitemap. `thank-you` and `404` carry `noindex`; they must stay crawlable for search engines to see it.
- **Content Security Policy:** set in a `<meta>` tag on every page. It allows the one inline script by its SHA-256 hash, so changing that script means updating the hash on every page. Inline `style` attributes are blocked; use a class.

### Browser and QA coverage

Tested locally in headless Chrome at 360 / 390 / 768 / 1024 / 1440 px:

- no horizontal overflow at any width on any page;
- every internal link, image, font, and `#anchor` resolves (including the `?package=` links from Services to the Contact form);
- no console errors, duplicate IDs, missing `alt` attributes, or broken images;
- mobile menu keyboard flow (open → first link focused; Shift+Tab/Tab wrap across toggle and menu; Esc restores focus; navigation closes the menu);
- form validation, live error clearing, package preselection for all seven values, failure fallback message with `mailto:`, and the stubbed form-service redirect to `/thank-you/`.

Lighthouse scores and real-device checks were not part of this workspace run — run Lighthouse on the deployed HTTPS URL for the final numbers. The site has no render-blocking third-party requests, images are WebP/PNG at display-friendly sizes, and fonts are preloaded. GitHub Pages does not support custom response headers; see `WEBSITE_AUDIT.md`.

### Small gotchas

- `404.html` uses root-relative paths (`/assets/...`). It works on the real domain; when previewing locally, open it from the server root at `/404.html`, which is how it was tested.
- The footer `logo-light.webp` and other footer images use `loading="lazy"`; if you script a full-page screenshot, scroll to the bottom first so lazy images load before measuring.
- `brand-assets/` is your source archive. The deploy workflow does not publish it.
