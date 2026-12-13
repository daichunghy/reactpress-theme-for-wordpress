# WordPress.org submission checklist

## Automated checks

Pushes to `main` and pull requests run `.github/workflows/theme-ci.yml`:

- **WordPress Theme Check** against the packaged theme in a WordPress environment.
- **Packaging sanity checks** via `bash pack.sh`, including required files, translation catalogs, and no dev-file leakage.

Both checks must pass before merging.

## Before upload

1. Run Theme Check in a local WordPress install with this theme active (CI runs the same check on pushes to `main` and pull requests).
2. Import [Theme Unit Test](https://codex.wordpress.org/Theme_Unit_Test) content and smoke-test:
   - Home, single, page, category, tag, search, 404
   - Comments (confirm a single comment form on singles)
   - Sticky posts, featured images
   - Category/archive pages show the site footer (copyright)
   - Site Editor → Styles → Dark variation
   - Keyboard focus and skip link
3. Build the zip (CI runs the same command with the same sanity checks):

```bash
bash pack.sh
```

4. `pack.sh` checks that the minimum WordPress version in both headers matches the schema in `theme.json` and supports version 3 (WordPress 6.6 or later). It confirms `dist/reactpress-blog.zip` has `reactpress-blog/` as its root and contains `style.css`, `theme.json`, `templates/index.html`, `readme.txt`, `screenshot.png`, and `inc/`. It also requires a non-empty, locale-named `.mo` for every bundled `.po` and checks the archive contains those files, including `languages/vi.mo` and `languages/zh_CN.mo`. Recompile catalogs before packaging changes to their matching `.po` files. The build fails if CI/docs/dev files leak into the archive.

## Upload

1. Log in to WordPress.org.
2. Open https://wordpress.org/themes/upload/
3. Upload `dist/reactpress-blog.zip`.
4. Reply on the review ticket: https://themes.trac.wordpress.org/ticket/298039

## Notes

- Do not include `.git`, `.github/`, `pack.sh`, CI/dev configs, or repo docs (`README.md`, `SUBMIT.md`) in the zip.
- Theme slug / text domain must remain `reactpress-blog`.
- Pack script: `pack.sh` at the repository root (excluded from the package).
