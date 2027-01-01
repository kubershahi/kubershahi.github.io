# kubershahi.github.io

Source for **[kubershahi.github.io](https://kubershahi.github.io)**, the personal website of Kuber Shahi: ML engineer and researcher working on data and training infrastructure for EEG foundation models at UC San Diego.

Built with [Jekyll](https://jekyllrb.com/) on the [al-folio](https://github.com/alshedivat/al-folio) theme.

## Where things live

| Content                   | File(s)                                                                         |
| ------------------------- | ------------------------------------------------------------------------------- |
| Homepage text             | `_pages/about.md`                                                               |
| Projects / research cards | `_projects/*.md`, `_research/*.md`                                              |
| News items                | `_news/*.md`                                                                    |
| CV page                   | `assets/json/resume.json` (loaded into `site.data.resume` by `jekyll-get-json`) |
| Site settings             | `_config.yml`                                                                   |
| Publications              | `_bibliography/papers.bib`; co-author links in `_data/coauthors.yml`            |
| Social icons              | `_data/socials.yml`                                                             |
| Images                    | `assets/img/`                                                                   |

Everything else is the al-folio theme (`_layouts`, `_includes`, `_sass`, `_plugins`, `_scripts`) and rarely needs editing. Jekyll expects these folders at the repository root.

## Run locally (conda, no Docker)

```bash
mamba env create -f environment.yml   # once; or: conda env create -f environment.yml
conda activate portfolio
bundle install                        # once, and after Gemfile changes (Ruby 4.0 includes the Bundler the lock file needs)

bundle exec jekyll serve --livereload            # preview at http://127.0.0.1:4000
JEKYLL_ENV=production bundle exec jekyll build   # the same build CI runs (~20 s)
npm ci && npx purgecss -c purgecss.config.js     # then, as CI does: drop unused CSS
python .github/scripts/subset_icon_fonts.py _site # and keep only the icons the site uses
```

Differences from the live site: GitHub Pages returns 404 for a folder without an `index.html`, but the local server doesn't, so test links with the link checker below. The last two steps only shrink files; skip them for a quick preview.

Check links the way CI does (after a production build):

```bash
lychee --no-progress --root-dir "$PWD/_site" --index-files index.html \
  --remap '_site(/?.*)/assets/(.*) _site/assets/$2' \
  --remap "https://kubershahi\.github\.io/(.*) file://$PWD/_site/\$1" '_site/**/*.html'
```

## Deploy

A push to `main` runs `.github/workflows/deploy.yml`. It builds the site, purges unused CSS, shrinks the icon fonts to the icons in use and publishes `_site` to the `gh-pages` branch, which GitHub Pages serves (`.nojekyll` stops Pages from running Jekyll a second time). Pull requests run the same build without publishing. After each deploy, and weekly, `broken-links-site.yml` checks local and external links. Dependabot (`.github/dependabot.yml`) opens at most one PR a month to update the commit-pinned actions.

After a deploy, check the live pages for layout shift, console errors and size (needs Google Chrome; a local URL works too):

```bash
node .github/scripts/check_live.mjs   # every page in the sitemap, on desktop, slow desktop and slow phone; exits 1 on a problem
```

## License

The theme code is MIT-licensed by al-folio's authors (see `LICENSE`). The site content (text, CV, images) is © Kuber Shahi.
