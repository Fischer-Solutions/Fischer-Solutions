# Maintenance

## Schedule

| When | What |
| --- | --- |
| Weekly | Confirm the site loads. Send yourself a message through `/contact/` |
| Monthly | Open both client sites from the Work page. Check that the certificate is valid |
| Quarterly | Run the checks below. Confirm prices, reply times, and package contents are true |
| Yearly | Review the privacy notice and accessibility statement, and update their dates. Check domain renewal |
| After any change | Run the checks below before pushing. A push to `main` publishes the site |

A free uptime monitor would replace the weekly loading check.

## Security updates

There are no packages to update.

1. Keep two-factor authentication on for GitHub, the DNS provider, and email.
2. Review the action versions in `.github/workflows/deploy.yml` twice a year.
3. If the inline script in the page `<head>` changes, update its hash in the `Content-Security-Policy` tag on every page. The browser console prints the new hash when it blocks the old one.
4. If you add an outside service, allow only its origin in the policy, and describe it in the privacy notice.
5. Never commit passwords or secret keys. This repository is public.

## Backups

Git is the backup. Keep a second copy away from GitHub, refreshed monthly:

```powershell
git clone --mirror https://github.com/Fischer-Solutions/Fischer-Solutions.git fischer-solutions-backup.git
```

To restore, clone that folder, run `python -m http.server` in the clone, and check the pages. Try this once a year. To undo a bad deploy, run `git revert <commit>` and push.

DNS, email forwarding, and GitHub settings are not in the repository. Keep a private note of them.

## Accessibility review

1. Use Tab, Shift+Tab, Enter, and Escape on every page. Focus must always be visible.
2. Open and close the mobile menu using only the keyboard.
3. Submit the contact form empty, and listen to the errors with NVDA (Windows) or VoiceOver (Mac, iPhone).
4. Zoom to 200% and 400%. Nothing should be cut off.
5. Run axe DevTools or Lighthouse, and check contrast by hand for text on dark or patterned sections.

## Checks before publishing

- HTML: <https://validator.w3.org/nu/>
- CSS: <https://jigsaw.w3.org/css-validator/>
- Structured data: <https://search.google.com/test/rich-results>
- Speed: <https://pagespeed.web.dev/>
- Browsers: Chrome, Firefox, Safari, one iPhone, and one Android phone
- New pages: add a unique title, description, canonical link, and `sitemap.xml` entry
