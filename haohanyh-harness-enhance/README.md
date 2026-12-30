# Harness Enhance 1.0.7

[中文](README.zh-CN.md) · [Changelog](CHANGELOG.md) · [API](../docs/api.md) · [Release ledger](../releases/enhance.json)

The market owns the seven tabs, editing workflows and tool orchestration in `src/`. The stable entry `../plugins/haohanyh-harness-enhance.plugin.js` declares identity, release, Enhance permission and page version. Its SHA-256 is `8e6701e7baa814d0084f2174614933c31397cb6c6143752def3983d0fa6d820e`. Harness 0.1.0 verifies this independently of the page archive `dist/page-1.0.7.json`, SHA-256 `072a1840ec9ec9973098dff5bcdaf2edfdd62cdd97eb5dc4c449f5a57451dc42`. The host checks the two ordered paths, UTF-8 sizes, entry, per-file digests, total size and compatible versions. Release metadata cannot authorize code.

## Build and debug

Use sibling checkouts named `flow-mythos` and `haohanyh-community-market` with Node 22.12 or newer. Run `pnpm install --frozen-lockfile` in the host, then `npm ci` in the market. From the market root, run `npm run page:type`, `npm run page:build` for an unpublished page, then `npm run page:check`. The last command compares a fresh in-memory build byte for byte. Review changes to `shared.json` before allowing new dependencies. Run `npm run index`, `node scripts/enhance.mjs` and `npm test`. Use `Get-FileHash -Algorithm SHA256 -LiteralPath <file>` on each original file.

In Harness run `pnpm browser:pack`, `pnpm enhance:check`, `pnpm type`, `pnpm lint`, `pnpm test` and `pnpm build`. Run `pnpm start` on [8091](http://127.0.0.1:8091/). Use fresh Chromium contexts and synthetic data. Inspect the opaque iframe and the host approval dialogs independently. Run `python -X utf8 tests/enhance_versions_browser.py` and the full production browser suite. The local fixture at `/static/market/plugins/haohanyh-harness-enhance.plugin.js` has no special installation authority.

## Contract and upgrade

`src/contract.ts` shares request and view types with Harness. Host API 1.0.0 is the minimum, with 2.0.0 excluded. A dedicated MessagePort carries bounded, numbered requests validated against exact methods, parameters and installed capabilities. Only scripts and downloads are enabled in the sandbox. The host handles storage, tool approval, file access, model credentials and assistant communication. The page cannot access the host database or an arbitrary network proxy. Existing MCP tokens stay in Harness. Session changes, AI requests, MCP calls, trials and browser actions require the corresponding host or assistant approval.

Update Harness first, then approve 1.0.6 → 1.0.7 in Plugins. The host keeps the same origin and IndexedDB `haohanyh-harness:plugins` version 3, Enhance schema 1. No data conversion, reinstallation or cache cleanup is needed. Config, Skills, usage, request logs, scripts and history, scenes, tasks, runs and preferences stay local. Chat branches, projects, workspaces and files remain authoritative in the host. Enhance stores stable references. Temporary grants do not migrate. Writes verify the tab owner, installation generation, approval, revision and schema. A failed update keeps the old installation. Previously verified bytes can be reopened offline while the host is available. Source switches and compatible downgrades need explicit consent. Incompatible schemas stop writes.

All 13 pinned descriptors from 1.0.0 through 1.0.6 use the same compatible page with their original capability limits. Assistant 1.0.6 still speaks protocol 1. The host checks capabilities per operation. Legacy 1.0.5 through 1.0.5.2 support extension management only. Legacy 1.0.5.3 also supports automation.

For 1.0.7.1 or 1.0.8, verify the paired baseline and run `node scripts/enhance.mjs --archive 1.0.7.1` with the chosen next version before editing current pins or files. Keep the published page under its versioned filename. Implement host gates first, build the new page with updated `release.json`, revise the descriptor and ledger, review both hashes and update the host pins, release assertions, fixtures and bilingual notes. Repeat both suites and both whitespace checks. Publish the host first once authorized.
