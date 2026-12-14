# Independent invitation deployments

Each finished variant has its own GitHub repository and Pages site. The repositories
are public for GitHub Free Pages hosting. Each publishes `main` from `/` using the
existing `.nojekyll` static setup; no server, secrets or additional service is needed.

| Variant | Repository | Source in this working checkout | Pages URL |
| --- | --- | --- | --- |
| Common invitation | `shubhambhandari29/himanshi-shubham-wedding` | `main` / `card/common` | https://shubhambhandari29.github.io/himanshi-shubham-wedding/ |
| Shubham’s individual card | `shubhambhandari29/shubham-wedding` | `card/shubham` | https://shubhambhandari29.github.io/shubham-wedding/ |
| Himanshi’s individual card | `shubhambhandari29/himanshi-wedding` | `card/himanshi` | https://shubhambhandari29.github.io/himanshi-wedding/ |

## Publishing from this checkout

The `origin` remote remains the original/common repository. The `himanshi-pages` remote targets Himanshi’s repository. The `shubham-pages`
remote targets the separate Shubham repository. Do not repoint the common Pages
source to the individual card branch.

After reviewing and checking Shubham’s changes:

```sh
npm run check
git push shubham-pages card/shubham:main
```

This pushes only the individual card’s branch to the deployment repository’s
`main`. It does not update the common repository’s `main` or Pages settings.
GitHub Pages rebuilds that individual site. Its repository also contains the
complete versioned source and tests, so it can be maintained independently.

The shared static paths are relative, so assets, maps and audio work beneath each
repository’s URL prefix. Each deployment includes only committed files. Untracked
user photos/assets in the working folder are not included in a push.

## Shared source and explicit modes

`variant.js` loads before `content.js` and selects `groom`, `bride` or `common`.
The template, controller, styles and canonical event data are shared. Individual
cards scope active programmes and contacts, while both formal introductions remain.
The common card starts Himanshi-first and supports both family tabs.

Run `npm run variant -- groom` on `card/shubham`, `npm run variant -- bride` on
`card/himanshi`, or `npm run variant -- common` on `main` / `card/common` to refresh
the selected mode and static HTML. Commit those two files and run `npm run check`.
Publish the bride branch with `git push himanshi-pages card/himanshi:main` and the
common branch with `git push origin main`. Shubham’s command is above. Shared
source changes must be carried to the other branches before their next release.

All three retain the approved boat and exclude PDF downloads and the removed
विनीत block. See [printed-card revision](BRIDE_CARD_UPDATE.md).
