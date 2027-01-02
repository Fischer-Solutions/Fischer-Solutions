# Fischer Solutions: fischersolutions.nx.kg

The website for **Fischer Solutions**, the one-person web studio of Michael Fischer in Whitestown, Indiana. Plain HTML, one stylesheet and one script. No frameworks and no build step: the files here are what the browser runs.

## Pages

| URL | What it is |
| --- | --- |
| `/` | Home, with the laptop that opens as you scroll |
| `/work/` | Both projects |
| `/work/true-barbers/`, `/work/fischer-lewis-lawn-care/` | Case studies |
| `/services/` | The four services |
| `/pricing/` | Starter, Growth and Premium |
| `/process/` | The four steps and what happens after someone gets in touch |
| `/about/` | Michael's story and working rules |
| `/faq/` | Questions and answers |
| `/contact/` | Project form, email and phone |
| `/thank-you/` | Shown after the form sends (hidden from search engines) |
| `/privacy/`, `/accessibility/` | Notices |
| `404.html` | Shown for any address that does not exist |

## Files

- `styles.css`: all styling. Colours and sizes are variables at the top of each section.
- `site.js`: menu, laptop scene, scroll effects and contact form.
- `img/`: pictures. `img/seq/` and `img/seq-s/` hold the laptop frames (desktop and phone). `img/share/` holds the pictures shown when a page is shared.
- `fonts/`: Mona Sans and its licence.
- `assets/img/brand/`, `favicon.ico`, `apple-touch-icon.png`: logos and icons.
- Everything else in `assets/` belongs to the previous design. No page uses it. It can be deleted once the new site has been live for a while.
- `brand-assets/`: original logo files. Not published.
- `sitemap.xml`, `robots.txt`, `site.webmanifest`, `CNAME`: support files.

The header and footer are repeated in every page, so a change to either has to be made in all of them, including `404.html`.

## Preview it on your computer

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Then open <http://127.0.0.1:4173/>. Opening `index.html` directly does not work properly, because links between pages need a server.

## Publishing

**Pushing to `main` publishes the site.** `.github/workflows/deploy.yml` publishes everything except `*.md` files, `.git*` and `brand-assets/`. To undo a bad change, revert the commit and push. The custom domain is set in *Settings > Pages* and in `CNAME`.

## Contact form

The form sends to FormSubmit at `https://formsubmit.app/f/ghssnct3xc`. Every field is required.

- The address is in `contact/index.html`, in both `action` and `data-endpoint`. If you change services, also change the `Content-Security-Policy` line at the top of each page, and the privacy notice.
- With JavaScript, the visitor sees an error and an email link if sending fails, and only reaches `/thank-you/` when the service confirms. Without JavaScript the browser posts the form directly.
- `/contact/?package=growth#contact-form` preselects a package. Values: `starter`, `growth`, `premium`, `redesign`, `care`, `local-search`, `notsure`.
- Never put a password or secret key in these files. The repository is public.

## Notes on the code

- **Scroll effects** are listed in one table in `site.js`. They follow the scroll position and move only `transform` and `opacity`. Without JavaScript every page is still and complete.
- **Reduced motion:** the owner chose to keep the scroll and menu animations for visitors whose device asks for reduced motion. The accessibility page says so.
- **Old section links** such as `/services/#pricing` are forwarded to the new pages by the `MOVED` list in `site.js`.
- **Structured data** is in each page's `<head>`. Update it when prices or contact details change.

---

## Before you announce it — please review these

These are the judgment calls and placeholders written during the build that only you can confirm.

### Copy and business claims

- **Timelines** shown on the Pricing and FAQ pages: *Starter ≈ 1 week, Growth 2–3 weeks, Premium timeline set after scope.* Adjust if your real turnaround differs.
- **Reply time:** the site promises a reply "usually within one business day." Change it everywhere (search every page for "business day") if that's not realistic during school weeks.
- **Package inclusions and prices:** Starter $150, Growth $200 (marked "Recommended"), Premium $300+ follow the prices on your previous site. Check the exact lists on `/pricing/` and the prices on `/` match what you actually deliver (page counts, revision rounds, delivery window, "written quote before any work begins").
- **Hosting & care and local search setup** are described as quoted separately. No monthly price is stated anywhere. Add one only if you have decided on it.
- **Student / local discounts** are not mentioned anywhere. Add a line if you offer them.
- **"How I got started" story** on `/about/` is written in general terms ("small experiments turned into a fascination…"). If any detail is off — how you actually learned, what your first paid project was — edit that section; it's your story. No ages, grades, or school names are stated beyond "teen developer."
- **True Barbers case study** uses only public facts visible on the live site (family-owned, Carmel, Indiana, 20+ years in business, the services listed, barbers, hours, booking). No performance numbers, traffic figures, or conversion claims are made.
- **Fischer & Lewis Lawn Care case study** describes only what is visible on the live site (the "under two minutes" booking message, mowing, edging, cleanup, email confirmations). No invented metrics.
- **No testimonials, reviews, star ratings, social media profiles, or street address** appear anywhere. Fischer Solutions stays a service-area business based in Whitestown — that's deliberate.

### Links

- **True Barbers:** `https://truebarbers.fischersolutions.nx.kg` (verified live, June 2026 build).
- **Fischer & Lewis Lawn Care:** `https://fischerlewislawncare.gt.tc/` is linked everywhere because it was the working URL at build time. The site was also reachable at a `.rf.gd` address; that address was returning errors during the build and is **intentionally not linked**. If the project moves to a permanent custom domain, search all files for `fischerlewislawncare.gt.tc` and update it.
- Both project sites belong to clients. If either goes offline, remove its "Visit the live site" button rather than leaving a dead link.

### Facts to keep current

- Email: `contact@fischersolutions.nx.kg` · Phone: `317-758-8631` (`tel:+13177588631`) · Domain: `https://fischersolutions.nx.kg`
- If the phone number or email changes, search every HTML file and `site.js` for the old one and replace it.
- `sitemap.xml` uses `lastmod` of `2027-01-02`; update it when you make meaningful changes.
