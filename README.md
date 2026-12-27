# Baiyun Open Classical Translation Toolkit

**白云古籍译读工作台 · v0.1.0 local prototype**

A local-first, human-reviewed workspace for multilingual study of public-domain classical texts, developed for BAIYUN TAOISM FOUNDATION's cultural education work. The interface is in Chinese; translation work can be recorded in English, Simplified Chinese, Traditional Chinese, Japanese, Korean, Spanish and Vietnamese.

## What works now

- Split source text by Chinese/Western sentence punctuation and line breaks.
- Record source editions, rights/provenance and shared terminology.
- Maintain side-by-side drafts, notes and named human-review status per language.
- Editing a reviewed draft resets that segment to draft status.
- Keep a simple local version history, export/import project JSON, and export Markdown (all or reviewed-only).
- Export a structured translation prompt for use in an AI account you are already authorized to use.
- Run offline after startup: no external packages, analytics, CDN or AI network calls.

**No live translation API is connected.** The example English translation is a demonstration draft written for this prototype, not a live model result. There is no awarded-credit claim or automatic entitlement to API credits.

## Run locally

Requires Node.js 20 or newer. No npm install is necessary.

```sh
node server.mjs
```

Open http://127.0.0.1:8765 in your browser. The server listens only on localhost. Stop it with Ctrl+C. On Windows, `Start-Local.ps1` locates Node in PATH or in an existing Codex runtime; it does not install software or change system policy.

```powershell
./Start-Local.ps1
```

If PowerShell blocks script execution, do not weaken the policy: run `node server.mjs` from a terminal with Node installed instead.

## Suggested workflow

1. Load the learning sample, or enter text you have rights to use, with its edition and rights statement.
2. Establish the project; select a target language.
3. Export a prompt and use an already authorized AI service, or enter your own translation. No external service is contacted by this app.
4. Paste drafts and add terminology/ambiguity notes. Draft edits are saved locally; explicit review requires a nonempty translation and reviewer name.
5. Export JSON backups regularly. Export reviewed Markdown for further editorial review before public use.

Changing the source metadata fields does not overwrite an established project until you use “建立分段项目”, which creates a fresh segmented project. Back up before replacing projects. Local history keeps the most recent 1,000 changes per segment/language; it is not an audit trail or multiuser collaboration system.

## Grant-credit-only policy

The foundation intends to use donated credits. Its Codex Open Source Fund application is recorded as submitted, not awarded. The prototype deliberately has no API key field or API request route. No paid plan, recharge, auto-reload or overage is enabled by this repository.

Before adding a live API adapter, verify the grant's actual organization/project, balance, expiry, eligible models and billing behavior. A soft usage budget cannot guarantee that an API bill will never occur. Do not activate live calls unless the account can meet the foundation's no-paid-overage requirement and the user approves the concrete setup. API secrets must remain server-side, outside Git, and must never be placed in browser storage.

## Data and privacy

Projects stay in the browser's localStorage for this localhost origin. They are not encrypted. Other people using the same browser profile may access them. Do not store sensitive personal records. Clearing browser data removes projects; a different browser/port has separate storage. Export JSON to preserve your work. No files are uploaded automatically, and the foundation website is not modified or connected.

The local server serves only four allowlisted assets; it has no write/upload/API endpoints. Public deployment needs separate security and privacy review. Do not expose the development server to a public network.

## License and text rights

Original software in this repository is released under the [MIT License](LICENSE). The ancient sample source is public domain; the newly written demonstration translation/notes are dedicated under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). No modern published translation or critical edition is bundled. User-imported texts and translations retain their own rights; MIT does not relicense those works. Verify the status of each edition and source before publishing.

## Development and verification

```sh
node --test
```

Tests cover segmentation, review requirements, revision history, import validation, prompt/export behavior and the local server's asset allowlist. Browser UI verification is recorded separately; automated core tests alone do not prove end-to-end browser behavior.

## Roadmap

Potential next steps: a verified donated-credit API adapter; search/terminology alignment; richer edition provenance; evaluation datasets with human approval; accessible export formats; and multiuser review. These are future plans, not current features or achievements.

## Maintainer

BAIYUN TAOISM FOUNDATION · contact@baiyuntaoism.org

This is a research and educational prototype. AI drafts and recorded reviewer status are not independently certified translations. Respect varied cultural interpretations and document uncertainty.
