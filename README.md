https://multi-route-static-site.netlify.app/

# Exam — UPSC CSE 2028 Master Repository

Synchronized, paper-wise vault for **UPSC CSE 2028** covering **Psychology Optional (Paper 1 & Paper 2)**, **GS Papers I–IV**, **Essay**, **Comparisons & Topper Forensics**, **Previous Year Question Papers (2010–2026)**, **Topper & Non-Topper Answer Copies (Checked vs. Unchecked across years)**, **Quant Workbooks**, and the **Live Multi-Route Web App**.

---

## Live Web App Routes (`Web_App/`)

Synced from [https://multi-route-static-site.netlify.app/](https://multi-route-static-site.netlify.app/):

| Route | Local File | Purpose |
|---|---|---|
| `/` | [`Web_App/index.html`](Web_App/index.html) | Psychology Study Atlas v10 (206 topics & Knowledge Graph) |
| `/arena/` | [`Web_App/arena/index.html`](Web_App/arena/index.html) | 100x Execution OS & FSRS Verification Arena |
| `/playbook/` | [`Web_App/playbook/index.html`](Web_App/playbook/index.html) | Essay Interactive Playbook v4 (12 Pillars, 121 PYQs) |
| `/ethics/` | [`Web_App/ethics/index.html`](Web_App/ethics/index.html) | GS4 Ethics Atlas v5 (42 Dossiers, 221 PYQs) |

---

## Repository Structure

```text
Exam/
├── README.md
├── .gitignore
├── Excel_Sheets/                     # All 4 master quant & PYQ Excel workbooks
├── Psychology_Optional/              # Paper-wise books, unit packs, dossiers, NCERT, topper notes & copies
│   ├── Paper_1/
│   │   ├── Grand_Master_Books/       # 7 Paper 1 compendiums & rapid revision books
│   │   ├── Unit_Packs_and_Rapid_Books/ # 28 files (P1 U01–U14 unit packs + rapid books)
│   │   ├── Individual_Dossiers/      # 95 dossiers (01_Tag001 – 95_Tag095)
│   │   └── Topper_Notes_and_Diagrams/ # Ravi Jain (AIR 9) P1 Diagrams, Definitions & 13 Unit Notes
│   ├── Paper_2/
│   │   ├── Grand_Master_Books/       # 6 Paper 2 compendiums & rapid revision books
│   │   ├── Unit_Packs_and_Rapid_Books/ # 28 files (P2 U01–U14 unit packs + rapid books)
│   │   ├── Individual_Dossiers/      # 65 dossiers (96_Tag096 – 160_Tag160)
│   │   └── Topper_Notes_and_Diagrams/ # Ravi Jain (AIR 9) P2 Diagrams, Definitions & 14 Unit Notes
│   ├── Combined_and_Strategy/        # Complete 160-Topic Bible, 46 Tail Tags, Strategy & NCERT XI–XII PDFs
│   └── Topper_Answer_Copies/         # Psychology topper copies (2013–2023: AIR 9, 10, 16, 41, 75 + 2024 Model Answers)
├── GS4_Ethics/                       # GS Paper IV study materials & audits
│   ├── Master_Books_and_Playbook/    # 8 master compendiums, rapid revision bibles & answer playbook
│   ├── Individual_Dossiers/
│   │   ├── Section_A_Theory/         # 33 theory dossiers (A01 – A33)
│   │   └── Section_B_Case_Studies/   # 9 case-study archetype dossiers (B01 – B09)
│   └── Quant_Audits/                 # 2013–2026 Quant Audit & v6 6-Iteration Audit PDFs
├── Essay/                            # 12-Pillar Master Playbook & 2010–2026 Quant Audits (3 PDFs)
├── Comparisons_and_Forensics/        # PSIR vs Psychology, Game Theory Comparison, Prelims & Topper Forensics
├── Previous_Year_Questions/          # Paper-wise & year-wise PYQs across ALL Mains papers
│   ├── GS1/                          # Official PDFs (2013–2026) + extracted Markdown
│   ├── GS2/                          # Official PDFs (2013–2026) + extracted Markdown
│   ├── GS3/                          # Official PDFs (2013–2026) + extracted Markdown
│   ├── GS4_Ethics/                   # 179 Sec A PYQs (2013–2026) + 42 Sec B Cases (2020–2026) + By_Year/
│   ├── Essay/                        # 121 Essay Prompts (2010–2026) + By_Year/
│   └── Psychology_Optional/
│       ├── Paper_1/                  # 390 PYQs (2013–2026) + By_Year/
│       └── Paper_2/                  # 392 PYQs (2013–2026) + By_Year/
├── Topper_and_Sample_Copies/         # Multi-year Checked vs. Unchecked, High vs. Low Rank & Non-Topper Copies
│   ├── 00_Master_Catalog/            # 1,926 toppers & 11,032 copies CSV catalog + curated comparison index
│   ├── GS1/                          # 01_Top_Rank_Checked, 02_Top_Rank_Unchecked, 03_Mid_and_Low_Rank_Checked, 04_Non_Topper_and_Unranked_Sources
│   ├── GS2/                          # Same 4 comparison tiers across years
│   ├── GS3/                          # Same 4 comparison tiers across years
│   ├── GS4_Ethics/                   # Same 4 comparison tiers across years
│   ├── Essay/                        # Same 4 comparison tiers across years
│   └── Non_Topper_Sample_Evaluations/# ConvertIAS evaluated student sample copies (1–4)
└── Web_App/                          # Deployable static site synced from Netlify
```

---

## Excel Workbooks (`Excel_Sheets/`)

1. [`01_Psychology_Optional_Master_782_PYQs_and_Quant_2013_2026.xlsx`](Excel_Sheets/01_Psychology_Optional_Master_782_PYQs_and_Quant_2013_2026.xlsx) — 782 PYQs (2013–2026), P1/P2 trackers, framing DNA, topper benchmarks & predictive engine
2. [`02_GS4_Ethics_Master_221_PYQs_and_Quant_2013_2026.xlsx`](Excel_Sheets/02_GS4_Ethics_Master_221_PYQs_and_Quant_2013_2026.xlsx) — 179 Section A PYQs + 42 Section B Case Studies + 3-paper comparison
3. [`03_Essay_Master_121_PYQs_and_Quant_2010_2026.xlsx`](Excel_Sheets/03_Essay_Master_121_PYQs_and_Quant_2010_2026.xlsx) — 121 Essay prompts (2010–2026), regime shift & Psych-to-Essay bridge
4. [`04_Essay_v7_Quant_and_Topper_Forensics_2010_2026.xlsx`](Excel_Sheets/04_Essay_v7_Quant_and_Topper_Forensics_2010_2026.xlsx) — 3-layer predictability audit, 21-topper forensics & D-Day scorecard
