# Website variants

Three complete replacements for the current site. Each folder is a whole website with its own pages, stylesheet, script, fonts and images. Plain HTML, CSS and JavaScript, no build step. The facts, prices and client details come from the current site.

| Folder | Idea |
| --- | --- |
| `1-main-street/` | An illustrated street. The two client sites appear in a barbershop window and on a lawn care trailer, and a shop awning runs across every page. |
| `2-written-quote/` | A three-part quote pad. Starter, Growth and Premium are the white, yellow and pink sheets, with prices in handwriting. |
| `3-big-mark/` | The FS logo mark, blown up and cropped differently on each page, in magenta and navy with very large type. |

## Pages in each

Home, Services, four service pages, Pricing, Work, two case studies, Process, About, FAQ, Contact, Privacy, Accessibility, thank-you and 404.

## Preview

From the repository root, run `python3 -m http.server 4173` and open `http://127.0.0.1:4173/variants/1-main-street/` (or another folder).

## Use one

Replace the site files at the repository root with the contents of the chosen folder. Keep `CNAME`, `.github/`, `brand-assets/` and the `.md` files. Old page addresses still work, and so do the package links such as `/contact/?package=growth`. Delete `variants/` before merging to `main`, because everything on `main` except `.md` files and `brand-assets/` is published.
