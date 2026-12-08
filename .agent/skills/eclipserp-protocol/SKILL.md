---
name: eclipserp-protocol
description: Mandatory engineering, versioning, data-preservation, Arabic Fusha, and automatic GitHub Pages deployment rules for EclipseRP. Activate automatically on any feature request, bug fix, UI change, or incremental update to the EclipseRP project.
---

# EclipseRP Engineering & Release Protocol

Follow these mandatory rules strictly on **every** EclipseRP feature request, bug fix, refactor, or incremental update:

## 1. Incremental Versioning Only (Never Rebuild From Scratch)
- **NEVER** wipe, delete, or rewrite the entire EclipseRP codebase from scratch.
- Treat every request as a surgical, **incremental patch** modifying only the targeted files/modules while preserving all existing architecture, UI layout, and working features.
- Always increment the version sequentially (`v1.6` -> `v1.7` -> `v1.8`, etc.) across:
  1. `src/config/version.ts` (`APP_VERSION` and `AI_HORDE_CLIENT_AGENT`)
  2. `package.json` (`"version"`) and synced `package-lock.json` (`npm install --package-lock-only`)
  3. `CHANGELOG.md` (add a new dated `## [vX.Y]` entry above the previous version)

## 2. Zero Truncation / 100% Complete Code
- Write **100% complete, production-ready code** for every modified or newly created file.
- **NEVER** use `// TODO`, `...`, `// rest of code here`, placeholder stubs, or abbreviated arrays/entries.
- Verify all TypeScript types, imports, relative paths (`base: './'`), and edge cases before building.

## 3. Preserve User Data & Full Modern Standard Arabic (`العربية الفصحى`) Support
- **Non-Destructive IndexedDB Migrations:** Never wipe or break existing IndexedDB stores (`characters`, `personas`, `lorebooks`, `sessions`, `settings`). Any schema addition must include a safe, non-destructive backfill/migration in `src/db/indexedDb.ts` that preserves all user-created data, edits, and chat histories.
- **Bilingual RTL/LTR & Fusha Integrity:** Maintain complete Arabic (`ar`, `dir="rtl"`, default) and English (`en`, `dir="ltr"`) translations in `src/i18n/translations.ts`, `dir="auto"` on user/chat prose, macro substitution (`resolveMacros`), and Modern Standard Arabic (`العربية الفصحى`) roleplay quality.
- **Cloud Backend Consistency:** Keep the AI Horde (`v2`) client (`src/services/aiHorde.ts`) clean and free of local-only backend/CORS blockers unless explicitly requested otherwise.

## 4. Automatic Build, Commit, Push & Live GitHub Pages Verification
At the end of **every** EclipseRP update—**without asking for confirmation first**:
1. Run `npm run build` (`tsc && vite build`) and confirm exit code `0` with zero TypeScript or Vite bundling errors.
2. Sync `package-lock.json` if `package.json` changed (`npm install --package-lock-only`).
3. Stage all changes (`git add -A`), commit with a clear versioned message (e.g., `Release EclipseRP v1.7: <summary>`), and push directly to `origin main`.
4. Watch the triggered GitHub Actions workflow (`Deploy EclipseRP to GitHub Pages`) until it succeeds (`gh run watch <id> --repo marco-3443/EclipseRP --exit-status`).
5. Verify the live GitHub Pages deployment at `https://marco-3443.github.io/EclipseRP/` returns `HTTP 200` and serves the newly built version bundle, then report the commit hash, workflow run ID, and live verification result.
