# ReactPress Blog

<div align="center">

<a href="https://www.reactpress.cc/">
  <img src="./screenshot.png" alt="ReactPress Blog — theme preview" width="100%" />
</a>

<br />

**Official [ReactPress](https://www.reactpress.cc/) block theme** — package slug `reactpress-blog`

<br />

[WordPress.org](https://wordpress.org/themes/reactpress-blog/) ·
[Docs](https://reactpress.cc/) ·
[ReactPress](https://github.com/reactpressjs/reactpress) ·
[Theme Starter](https://github.com/reactpressjs/reactpress-theme-starter)

<br />

<img src="https://img.shields.io/badge/License-GPLv2-22c55e?style=flat-square" alt="GPLv2 License" />
<img src="https://img.shields.io/wordpress/theme/v/reactpress-blog?style=flat-square&logo=wordpress&label=wordpress.org" alt="WordPress.org version" />
<img src="https://img.shields.io/badge/WordPress-6.7%2B-21759b?style=flat-square&logo=wordpress" alt="WordPress 6.7+" />
<img src="https://img.shields.io/badge/PHP-7.4%2B-777BB4?style=flat-square&logo=php" alt="PHP 7.4+" />

</div>

---

A clean two-column Full Site Editing (FSE) theme aligned with the [ReactPress Theme Starter](https://github.com/reactpressjs/reactpress-theme-starter) layout: hero carousel, category filter, article cards, and recommended sidebar.

| | |
| --- | --- |
| Theme name | ReactPress Blog |
| Package / text domain | `reactpress-blog` |
| Version | 1.3.14 |
| Requires at least | WordPress 6.7 |
| Requires PHP | 7.4 |
| Tested up to | 7.1 |
| License | GPLv2 or later |
| WordPress.org | [wordpress.org/themes/reactpress-blog](https://wordpress.org/themes/reactpress-blog/) |

## Install

**From WordPress.org**

1. In wp-admin, go to Appearance → Themes → Add New.
2. Search for **ReactPress Blog**, or open the [theme page](https://wordpress.org/themes/reactpress-blog/) and choose Download.
3. Install and activate the theme.
4. Open Appearance → Editor to adjust navigation, styles, and template parts.
5. Optional: select the **Dark** style variation under Styles.
6. Optional: Appearance → Customize → **ReactPress Blog** for colors, infinite scroll, and feed settings.

**From this repository**

1. Symlink or copy this repo into `wp-content/themes/reactpress-blog`.
2. Activate **ReactPress Blog** under Appearance → Themes.
3. Open Appearance → Editor to adjust navigation, styles, and template parts.
4. Optional: select the **Dark** style variation under Styles.
5. Optional: Appearance → Customize → **ReactPress Blog** for colors, infinite scroll, and feed settings.

## Customize ReactPress Blog

ReactPress Blog includes a Customizer panel for adjusting the theme's colors, header identity options, post feed behavior, and sidebar width.

### Open the Customizer

1. Log in to your WordPress dashboard.
2. Go to **Appearance → Customize**.
3. Open the **ReactPress Blog** panel.
4. Select **Publish** after making your changes to save them.

### Header & Identity

Open **ReactPress Blog → Header & Identity** to configure:

- **GitHub URL:** Enter a valid GitHub profile or project URL to show a GitHub icon in the site header. Leave the field empty to hide the icon.
- **Show Login / Register buttons:** Enable or disable the Login and Register buttons in the header.
- **Footer / About HTML:** Add content to display in the About area of the footer and sidebar. If left empty, the theme uses the site tagline or its fallback.

### Colors

Open **ReactPress Blog → Colors** to customize the theme palette:

- **Primary color:** Default: `#f44336`.
- **Primary button color:** Default: `#c62828`.
- **Background color:** Default: `#e7eaee`.
- **Surface (card) color:** Default: `#ffffff`.
- **Text color:** Default: `#1a1a1a`.
- **Link color:** Default: `#4299e1`.

Use each color control to choose a color. The theme accepts HEX color values.

### Layout & Feed

Open **ReactPress Blog → Layout & Feed** to adjust the post feed and sidebar:

- **Infinite scroll (load more on scroll):** When enabled, more posts load as visitors scroll. When disabled, the theme displays classic pagination instead. This option is enabled by default.
- **Posts loaded per page:** Sets how many posts are loaded at a time in the home and archive feeds, including infinite scroll. Enter a whole number from **1 to 50**. The default follows the WordPress **Settings → Reading → Blog pages show at most** value (10 if that option is unavailable).
- **Sidebar width (rem):** Sets the sidebar width in rem units. Enter a value from **14 to 28**. The default is **18 rem**.

After changing your settings, check the preview and select **Publish** to apply them.

## Package an update

Requires Bash, jq, rsync, zip and unzip.

```bash
bash pack.sh
```

Creates `dist/reactpress-blog.zip` with archive root `reactpress-blog/` (WordPress.org requirement). `pack.sh`, `README.md`, and `SUBMIT.md` are excluded from the zip.

The theme is listed at https://wordpress.org/themes/reactpress-blog/. Upload a new version at https://wordpress.org/themes/upload/.

See [`SUBMIT.md`](./SUBMIT.md) for the packaging checklist.

## Features

- Block theme with Site Editor support
- Home hero carousel (sticky / recent posts with covers)
- Category filter bar and ReactPress-style article cards
- Sidebar with recommended readings and colorful tags
- Header tools: search, light/dark toggle, optional GitHub link, login/register
- Infinite scroll for the post feed (optional classic pagination)
- Customizer panel for colors, sidebar width, and feed settings
- Single post, page, archive, search, and 404 templates
- Light default palette and Dark style variation

## Related

- [ReactPress](https://github.com/reactpressjs/reactpress) — CMS, admin, CLI
- [ReactPress Theme Starter](https://github.com/reactpressjs/reactpress-theme-starter) — Next.js public site theme
- [ReactPress for VS Code](https://github.com/reactpressjs/reactpress-for-vscode) — publish companion
- [Documentation](https://reactpress.cc/)

## License

GPLv2 or later. See `license.txt` and `readme.txt`.

ReactPress Blog, Copyright 2024–2026 ReactPress / FECommunity.
