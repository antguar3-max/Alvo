# Alvo

A phone-first gym tracker: plan a weekly split, log workouts one exercise at a time against last time's numbers, and keep a streak. A coach turns a short questionnaire into calorie, protein and training targets, with the research behind each tip. It installs to the home screen and works offline.

Built with React, TypeScript and Vite. Accounts and syncing use Firebase.

## Run it

Needs Node 22 or newer.

```sh
npm install
npm run dev      # development server
npm run check    # formatting, lint, tests and build: everything CI runs
npm run build    # writes dist/, which any static host can serve over HTTPS
```

## Hosting

Every push to `main` runs the checks and publishes to GitHub Pages at https://antguar3-max.github.io/Alvo/. This needs **Settings → Pages → Source** set to **GitHub Actions** once.

## Your data

Data is saved in the browser. Signing in also keeps a copy in Firebase and syncs it between devices. `firestore.rules` limits each account to its own data: paste it into **Firestore → Rules** in the Firebase console. **Profile → Backup** exports a copy to a file.

Scanning a food sends its barcode, and nothing else you've entered, to [Open Food Facts](https://world.openfoodfacts.org).

This repository is public, so don't commit backups. `.gitignore` covers the usual file names.

## Working on it

[CLAUDE.md](CLAUDE.md) covers how the code is organised, how to add a feature, and the design rules. `legacy/` holds the original claude.ai artifact for reference.
