# Manual Firebase deploy

Live site: https://mohak-the-vibe.web.app/

`firebase.json` and `.firebaserc` are already in the repo (public dir `out`, project `mohak-the-vibe`), so **`firebase init` is not needed**. Only run it on a fresh clone with those files missing.

## One-time setup

```bash
npm install -g firebase-tools   # or prefix every command below with: npx
firebase login                  # opens browser, sign in with the Google account that owns the project
firebase projects:list          # confirm mohak-the-vibe is listed
```

## Each deploy

```bash
git pull                        # start from latest main
npm ci                          # install dependencies
npm run build                   # static export into ./out
firebase deploy --only hosting  # uses project from .firebaserc
```

To pick the project explicitly instead: `firebase use mohak-the-vibe` (or add `--project mohak-the-vibe` to the deploy command).

## Checks

- `out/` must exist after the build, otherwise the deploy has nothing to publish.
- Catalog data comes from the Google Sheet at build time, so rebuild and redeploy to publish sheet changes.
- Preview before going live: `firebase hosting:channel:deploy preview` gives a temporary URL.
- Roll back: Firebase console -> Hosting -> Release history -> Rollback.

## If `firebase init` is ever needed

```bash
firebase init hosting
```

- Project: Use an existing project -> `mohak-the-vibe`
- Public directory: `out`
- Single-page app rewrite: No
- Automatic builds with GitHub: No (handled by `.github/workflows/firebase-deployment.yml`)
- Do not overwrite existing files such as `out/404.html` or `index.html`

## Automatic deploys

See `.github/workflows/firebase-deployment.yml`. It needs the `FIREBASE_SERVICE_ACCOUNT` GitHub secret (service account JSON). Never commit that JSON.
