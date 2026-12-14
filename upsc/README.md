# UPSC CSE 2028 — Unified 5-Route Execution OS & Forensics Suite (GitHub Pages Ready)

Static, zero-build, 5-route web application with relative paths throughout so it deploys cleanly on **GitHub Pages** (both project subpaths like `https://<user>.github.io/<repo>/` and custom domains/root repos) without needing Netlify.

## Routes
- `/` (`index.html`) — **Psychology Study Atlas v10** (206 topics, PYQ frequency, deep-linked to Essay & GS4)
- `/arena/` (`arena/index.html`) — **100x Execution OS & Verification Arena (v9.1)** (Daily FSRS-4.5 Queue, Handwritten Photo Grader via client-side Gemini BYOK API key + offline rubric fallback, 60s Voice Cold Recall, Divide-by-30 Unit Test, `IMPOSSIBLE.md` Failure Ledger)
- `/playbook/` (`playbook/index.html`) — **Essay Interactive Playbook v4** (12 pillars, 121 PYQs)
- `/ethics/` (`ethics/index.html`) — **GS4 Ethics Atlas v5** (42 full 5-spread dossiers, 221 verbatim PYQs)
- `/forensics/` (`forensics/index.html`) — **UPSC Mains Examiner Forensics Deep Report** (12 interactive side-by-side Failed vs. Top-1% copy dissections with 45-second Eye-Track mode)

## Deploy to GitHub Pages
1. Unzip the contents directly into the root of your GitHub repository (keep `.nojekyll` at the repo root).
2. Commit and push to `main`.
3. In GitHub repo **Settings → Pages → Build and deployment**, set **Source** to **Deploy from a branch**, select `main` and `/ (root)`, and save.
4. No build step, no bundler, and no server required. All progress (`localStorage`) and Gemini Photo Grader (BYOK API key) run 100% client-side.
