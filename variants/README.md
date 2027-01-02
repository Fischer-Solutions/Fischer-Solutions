# Website designs

Two complete redesigns of the site. Each folder has its own pages, stylesheet, script, fonts and images. Plain HTML, CSS and JavaScript, no build step. Facts, prices and client details come from the current site. The scenes are 3D renders with the real client sites on the screens.

| Folder | Idea |
| --- | --- |
| `after-hours/` | A desk at night. The laptop opens by itself when the page loads, scrolls the True Barbers site on its screen, then brings up Fischer & Lewis Lawn Care. Visitors can pause or replay it. |
| `daylight/` | A sunlit plaster and stone set with the FS mark as a solid object beside both client sites. |

Pages in each: Home, Work, two case studies, Services, Pricing, Process, About, FAQ, Contact, thank-you, Privacy, Accessibility.

## Preview

From the repository root, run `python3 -m http.server 4173` and open `http://127.0.0.1:4173/variants/after-hours/` or `http://127.0.0.1:4173/variants/daylight/`.

## Before one goes live

- Redirect the four old `/services/<name>/` addresses to the matching section of `/services/`.
- Carry over the 404 page, sitemap, social share image, structured data and web manifest.
- Keep `CNAME`, `.github/`, `brand-assets/` and the `.md` files.
- Delete `variants/` before merging to `main`, because almost everything on `main` is published.
