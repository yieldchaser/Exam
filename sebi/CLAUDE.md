# SEBI Grade A module: working notes

State as of 26 December 2026. Content is complete and frozen. Scheduled refresh: after the 1 February 2027 Budget and the next RBI policy.

## Rules
- Do not touch UPSC files or UPSC mode in `/brain/`. Its output there must stay identical.
- SEBI work lives in `/sebi/`, plus the SEBI-only parts of `/brain/index.html` (gated by `activeExam === 'sebi'`).
- No Mermaid. No sideways scrolling at 320, 375, 390 or 1440 px. Tap targets at least 44 px.
- Never invent a PYQ year or present a written question as a real one.
- Keep notes short. Check facts at the source and say so where that was not possible.

## Where things are
- `index.html`: the whole app, one inline script. Progress is in `localStorage['sebi_quant_os_v1']`, shared with `/brain/`. Always write through `commit()`, which merges, so neither page wipes the other.
- `data/notes_*.json`: one file per pillar, loaded on demand. Each topic has `plain`, `lesson` (4 to 6 steps for a first-time reader), optional `figs` (inline SVG), `notes`, `numbers`, `traps`, optional `example`, and `mcqs`. Companies Act topics also have `penalties`.
- `mcqs`: five options, `answer` is a 0-based index, `x: 1` marks exam level. Mistakes are saved as `TOPIC:index`, so only ever ADD questions at the end. Keep answers balanced across the five positions.
- `data/pyq_vault.json`: 227 PYQs. `data/phase1_drills.json`: five drill sets. `data/sebi_brain_graph.json`: Brain nodes and merit shares. `data/sebi_portal_data.json`: everything else.
- `docs/`: older snapshots, not updated.

## Settled facts
- Final score: English 28.33%, Paper 2 56.67%, interview 15%. Phase 1 only qualifies.
- Paper 2: 100 questions, 90 minutes, five options, -0.25 (SEBI handout, February 2026).
- Mock mix: Finance 25, Management 19, Companies Act 15, Commerce 14, Costing 14, Economics 13 (average of the last two papers).
- Mocks draw two exam-level questions for every warm-up, unseen first (`drawMock`).
- Syllabus checked against the annexure in SEBI's October 2025 notification.
- Ind AS 1 para 74: a lender's waiver after year end keeps the loan non-current up to FY 2025-26, and current from FY 2026-27.
- NPS exit rules follow the PFRDA regulations as amended on 16 December 2025.

## To do
- After the Budget and RBI policy: FIN-02 (rates and its corridor diagram), FIN-14, FIN-15, the cheat sheet rows in `notes_finance.json` (`meta.sheet`), and any cards, questions or Brain summaries that quote those figures.
- When the 2027 notification comes out (expected around 29 January): compare the syllabus, pattern and dates.
- Check FIN-11 limits against SEBI's circulars. Many come from summaries.
- Known gaps: ten topics have no PYQ; no Phase 1 reasoning, English or general awareness PYQs; only two reading and two precis passages.

## Deploys
Pushing to `main` deploys through GitHub Actions in about 5 minutes. If a run sits on "Checkout" for over 10 minutes, cancel it: later deploys queue behind it.
