# Independent invitation deployments

Each finished variant has its own GitHub repository and Pages site. The repositories
are public for GitHub Free Pages hosting. Each publishes `main` from `/` using the
existing `.nojekyll` static setup; no server, secrets or additional service is needed.

| Variant | Repository | Source in this working checkout | Pages URL |
| --- | --- | --- | --- |
| Common invitation | `shubhambhandari29/himanshi-shubham-wedding` | `main`; pending programme revision on `update/common-groom-schedule` | https://shubhambhandari29.github.io/himanshi-shubham-wedding/ |
| Shubham’s individual card | `shubhambhandari29/shubham-wedding` | `card/shubham` | https://shubhambhandari29.github.io/shubham-wedding/ |
| Himanshi’s individual card | To be created after her card is prepared | Future `card/himanshi` | Not deployed |

## Publishing from this checkout

The `origin` remote remains the original/common repository. The `shubham-pages`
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

No placeholder deployment is created for Himanshi before her individual wording,
programme, family details and venue/contact scope have been prepared.
