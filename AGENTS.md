# ENAC GSEA Aero Lexis — AI Agent Guidelines & Architecture Rules

This repository houses the official **ENAC GSEA Aero Lexis Interactive Vocabulary Hub and SCORM 1.2 Package** for ENAC (École Nationale de l'Aviation Civile).

---

## 1. System Architecture & Invariant Rules (Permanent)

These architectural rules apply across all releases and must be strictly maintained during any modification or refactoring:

### A. SCORM 1.2 Strict Offline Self-Containment
- **Zero External Dependencies**: The package must run completely offline within LMS environments (ENAC Moodle / eCampus). Do not use external CDNs for scripts, fonts, icons, or stylesheets.
- **Asset Indexing**: All distributed assets (HTML, compiled CSS, local scripts, local images, audio files) must be tracked in `imsmanifest.xml`.
- **Packaging Integrity**: Every file listed in `imsmanifest.xml` must exist on disk. Run `npm test` and `npm run package` to automatically validate manifest integrity and bundle the SCORM 1.2 zip.

### B. Mandatory Automated Pre-Commit Headless Validation Invariant
- **Zero-Bug Enforcement**: No commit or push may EVER be executed without first running `npm test` (`node scripts/validate.js`) and verifying a 100% pass rate.
- **Strict Exception Halting**: Any unhandled `ReferenceError`, `TypeError`, or syntax error halts the build immediately.

### C. Mandatory Pre-Implementation Response & Approval Gate
- **No Direct Changes Without Prior Response**: ALL questions, requests, or suggested modifications from the user require a thorough review, report, and recommendation from the AI assistant **BEFORE** implementing any changes.
- **Proceed / Ignore Prompt**: Every proposal or review must conclude with an explicit prompt asking the user whether to **proceed or ignore/adjust** (e.g. *"Please let me know if you would like me to proceed with these changes, or ignore/adjust."*).
- **Explicit Confirmation Required**: The assistant must wait for explicit approval (such as *"Proceed"*, *"Approved"*, the author shorthand code **`PX`**, or further instructions) before modifying any codebase files.
- **Tiered On-Demand Detail Protocol (Default Ultra-Concise)**:
  - **Level 1 (Default — Ultra-Concise)**: Default to brief, 1–3 line confirmations for routine actions, builds, backups, or approvals.
  - **Level 2 ("More detail" / "Expand" / "Detail")**: When requested, expand with exact file paths, size metrics, key differences, and summary tables.
  - **Level 3 ("Full detail" / "Deep dive")**: Full technical breakdowns, line diffs, architectural analyses, and test logs.

### D. Plain English & Global B2 Accessibility (Zero Academic Jargon & No 'Faculty')
- All student-facing and teacher-facing instructions must use clear, simple, plain English easily understood by any B2 learner worldwide.
- Never use pedagogical meta-labels or academic jargon (`"scaffolding phrases"`, `"discourse markers"`, etc.).
- **Strict Prohibition of the Term 'Faculty'**: Never use `"faculty"` across any UI labels, headings, documentation, or responses. Always use `"Teachers"`, `"Teaching Team"`, `"Teaching Staff"`, or `"Course Administration"`.

### E. Static Deployment Guard (`.nojekyll` & GitHub Pages)
- **`.nojekyll` Invariant**: The `.nojekyll` file must permanently remain in the repository root to prevent GitHub Pages from invoking the default Jekyll builder.
- **Single-Step Remote Synchronization**: Whenever instructed to `"Commit"` or `"Commit changes"`, execute **both** `git commit` AND `git push origin main` together in one seamless step.

### F. Student Privacy & Zero PII Protocol
- **Strict Codebase Anonymity**: The Git codebase must NEVER contain real student names, PII, or credentials.
- **Zero Student PII in AI Chat**: Real student names must NEVER be entered or output in conversation history.

### G. Invisible Copyright & Authorship Attribution
- All materials are protected under French Intellectual Property law (Articles L.111-1 & L.121-1 CPI) with author attribution to **Phil PARRIS** (ENAC — Département LH / LAN), kept 100% invisible on student UI via `<meta>` tags, `COPYRIGHT.md`, and code headers.

### H. Automated Project Backups (`backup1`–`backup3`, `backupt`, `backupg`, `backupl`, `backups` & `backup all`)
- **`backup1` / `backup2` / `backup3`**: Backs up `GSEA_semester_1`, `GSEA_semester_2`, or `GSEA_semester_3` into `/Users/philparris/Documents/moodle_backups/<project>/`.
- **`backupt` (`backup teachers`)**: Backs up `GSEA_teachers` into `/Users/philparris/Documents/moodle_backups/GSEA_teachers/`.
- **`backupg` (`backup global`)**: Backs up `GSEA_Global` into `/Users/philparris/Documents/moodle_backups/GSEA_global/`.
- **`backupl` (`backup lexis`)**: Backs up `GSEA_aero_lexis` into `/Users/philparris/Documents/moodle_backups/GSEA_aero_lexis/`.
- **`backups` (`backup studio`)**: Backs up `GSEA_studio` into `/Users/philparris/Documents/moodle_backups/GSEA_studio/`.
- **`backup all`**: Runs `npm run backup:all` (or `node scripts/backup.js all`) to bundle dated archives across all seven active hubs into `/Users/philparris/Documents/moodle_backups/<project>/` and confirms their file paths and sizes.

### I. Sandbox Safe-Testing Protocol (`sandbox` Trigger)
- **`sandbox <idea>` Trigger**: Exploratory visual, colour, layout, and cross-hub navigation experiments must NEVER modify live hub production files, `index.html`, or SCORM/ISO/DMG packages.
  - Visual, theme, and cross-hub navigation experiments are implemented strictly in `GSEA_Global/moodle-preview.html` (excluded from `imsmanifest.xml`) and pushed only to `GSEA_global` for safe live review at `https://powerforcemotiondrive-pixel.github.io/GSEA_global/moodle-preview.html`.
  - Deep single-hub content or logic experiments are staged on a standalone preview file or local Git branch, leaving `main` untouched.
- **Promotion Gate**: Only after explicit user review and approval (`PX` / *"apply to live"*) are approved changes ported into the real hub source files, rebuilt (`npm run package`), and pushed.

---

## 2. Standard Development & Verification Commands

```bash
# Run automated pre-commit test suite
npm test

# Bundle and verify SCORM 1.2 package zip
npm run package

# Safely ingest a newly dropped SCORM export zip
npm run ingest path/to/incoming.zip
```
