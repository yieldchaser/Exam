import json
import os
import re
import subprocess

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def extract_js_literal(html_text, var_name):
    """Extract a JS object/array literal assigned to `const <var_name> = ...;` using Node for exact parsing."""
    m = re.search(rf'const\s+{re.escape(var_name)}\s*=\s*', html_text)
    if not m:
        raise ValueError(f"Variable {var_name} not found")
    start = m.end()
    # Find matching closing brace/bracket
    open_ch = html_text[start]
    close_ch = '}' if open_ch == '{' else ']'
    depth = 0
    in_str = None
    esc = False
    end = start
    for i in range(start, len(html_text)):
        ch = html_text[i]
        if esc:
            esc = False
            continue
        if in_str:
            if ch == '\\':
                esc = True
            elif ch == in_str:
                in_str = None
            continue
        if ch in ('"', "'", '`'):
            in_str = ch
        elif ch == open_ch:
            depth += 1
        elif ch == close_ch:
            depth -= 1
            if depth == 0:
                end = i + 1
                break
    raw = html_text[start:end]
    res = subprocess.run(
        ['node', '-e', 'const fs=require("fs");const s=fs.readFileSync(0,"utf8");console.log(JSON.stringify(eval("("+s+")")));'],
        input=raw,
        capture_output=True,
        text=True,
        encoding='utf-8',
        check=True,
    )
    return json.loads(res.stdout)



def clean_anchor(val, limit=320):
    txt = str(val).strip()
    if len(txt) <= limit:
        return txt
    chunk = txt[:limit]
    best = max(chunk.rfind('.'), chunk.rfind('?'), chunk.rfind('!'))
    if best >= int(limit * 0.4):
        return chunk[:best + 1].strip()
    return chunk.rsplit(' ', 1)[0].rstrip(',;:- ') + '…'
    return txt[:limit].rsplit(' ', 1)[0].rstrip(',;:- ') + '...'

def main():
    nodes_by_id = {}
    edges = []

    def reg(node):
        nodes_by_id[node['id']] = {k: v for k, v in node.items() if k != 'children'}
        return node

    # 1. Psychology (index.html -> ATLAS)
    with open(os.path.join(REPO, 'index.html'), 'r', encoding='utf-8') as f:
        psych_html = f.read()
    atlas = extract_js_literal(psych_html, 'ATLAS')
    p_nodes = atlas.get('nodes', [])

    p1_units, p2_units = {}, {}
    for n in p_nodes:
        nid = n['id']
        is_core = bool(n.get('core', True))
        paper = n.get('paper', 'P1')
        u_key = f"{paper} · {n.get('unit', 'U00')} {n.get('unit_name', '')}".strip()
        yield_val = int(n.get('marks') or (n.get('pyq_count') or 1) * 10)
        thinkers = n.get('thinkers') or []
        studies = n.get('studies') or n.get('anchors') or []
        leaf = reg({
            'id': nid,
            'label': n.get('title', nid),
            'paper': 'Psych',
            'storeKey': 'upsc_psych_atlas_v6_state',
            'storeId': nid,
            'core': is_core,
            'yield': max(10, yield_val),
            'quota': f"{'Core-160' if is_core else 'Extra-46 (Q1/Q5 Breadth)'} · {n.get('pyq_count', 0)} PYQs",
            'anchors': [clean_anchor(x) for x in (thinkers + (studies[:4] if isinstance(studies, list) else []))],
            'summary': n.get('gist') or n.get('summary') or '',
            'blueprint': '10m Q1/Q5 (7m): Definition + 1 Classic Study + 1 Indian Anchor + Boxed Schematic | 20m/50m: Competing Theories + Critique + Applied Bridge.',
            'dossierUrl': f"../?node={nid}",
            'arenaPrompt': f"[{paper} {n.get('unit', '')}] {n.get('title', '')}",
            'arenaDur': 420 if not is_core else 900,
        })
        target_map = p1_units if paper == 'P1' else p2_units
        target_map.setdefault(u_key, []).append(leaf)

    p1_children = [reg({'id': f"PSYCH:P1:{k}", 'label': k.replace('P1 · ', ''), 'paper': 'Psych', 'core': True, 'yield': 35, 'children': v}) for k, v in sorted(p1_units.items())]
    p2_children = [reg({'id': f"PSYCH:P2:{k}", 'label': k.replace('P2 · ', ''), 'paper': 'Psych', 'core': True, 'yield': 35, 'children': v}) for k, v in sorted(p2_units.items())]
    psych_p1_branch = reg({
        'id': 'PSYCH:P1',
        'label': 'Psychology P1 (250m)',
        'paper': 'Psych',
        'core': True,
        'yield': 250,
        'quota': f"95 Core + Extra Q1/Q5 tags ({sum(len(c['children']) for c in p1_children)} topics)",
        'children': p1_children,
    })
    psych_p2_branch = reg({
        'id': 'PSYCH:P2',
        'label': 'Psychology P2 (250m)',
        'paper': 'Psych',
        'core': True,
        'yield': 250,
        'quota': f"65 Core + Extra Q1/Q5 tags ({sum(len(c['children']) for c in p2_children)} topics)",
        'children': p2_children,
    })

    # 2. GS 1-3 (gs123/index.html -> TOPICS, BI_HOOKS)
    with open(os.path.join(REPO, 'gs123', 'index.html'), 'r', encoding='utf-8') as f:
        gs_html = f.read()
    gs_topics = extract_js_literal(gs_html, 'TOPICS')
    bi_hooks = extract_js_literal(gs_html, 'BI_HOOKS')

    quota_note = {
        'GS1': 'R1 Post-2017 Quotas: History 75m · Society 10.3m/topic',
        'GS2': 'R1 Post-2017 Quotas: IR 50m (12.5m/topic) · Gov 10.1m/topic',
        'GS3': 'R1 Post-2017 Quotas: Economy 50m · Security 50m (10.0m/topic) · Agri 50-60m',
    }
    gs_papers = {'GS1': {}, 'GS2': {}, 'GS3': {}}
    for t in gs_topics:
        p = t['paper']
        dom = t.get('domain', 'General')
        is_core = t.get('tier') != 'Bouncer-20'
        nid = f"GS123:{t['id']}"
        leaf = reg({
            'id': nid,
            'label': t['name'],
            'paper': p,
            'storeKey': 'upsc_gs123_atlas_v17_state',
            'storeId': t['id'],
            'core': is_core,
            'yield': int(round(float(t.get('marks') or 10))),
            'quota': f"{t['tier']} · {t.get('hours', 5)}h · {quota_note[p]}",
            'anchors': [clean_anchor(x) for x in [t.get('articles'), t.get('sc_cases'), t.get('committees_data'), f"Trap: {t['examiner_trap']}" if t.get('examiner_trap') else None] if x],
            'summary': t.get('notes', ''),
            'blueprint': t.get('topper_skeleton', "Intro -> 3 Micro-headings -> Drawable Diagram -> Balanced 'Thus...' Synthesis"),
            'dossierUrl': f"../gs123/?topic={t['id']}",
            'arenaPrompt': f"[{p} · {dom}] {t['name']}",
            'arenaDur': 420 if float(t.get('marks') or 10) <= 10 else 660,
        })
        gs_papers[p].setdefault(dom, []).append(leaf)

    gs_paper_branches = {}
    for p in ('GS1', 'GS2', 'GS3'):
        dom_nodes = [
            reg({'id': f"GS:{p}:{d}", 'label': f"{d} ({len(ls)})", 'paper': p, 'core': True, 'yield': 40, 'children': ls})
            for d, ls in sorted(gs_papers[p].items())
        ]
        gs_paper_branches[p] = reg({
            'id': f"GS:{p}",
            'label': f"{p[:2]} {p[2:]} (250m)",
            'paper': p,
            'core': True,
            'yield': 250,
            'quota': f"{sum(len(d['children']) for d in dom_nodes)} topics · {quota_note[p]}",
            'children': dom_nodes,
        })

    # 3. GS 4 Ethics (ethics/index.html -> DB, GS4_QUOTES)
    with open(os.path.join(REPO, 'ethics', 'index.html'), 'r', encoding='utf-8') as f:
        eth_html = f.read()
    eth_db = extract_js_literal(eth_html, 'DB')
    eth_quotes = extract_js_literal(eth_html, 'GS4_QUOTES')

    sec_a_core, sec_a_ext, sec_b = [], [], []
    for d in eth_db.get('dossiers', []):
        code = d['code']
        is_sec_b = d.get('section') == 'B'
        is_top15 = bool(d.get('frontier')) or is_sec_b
        nid = f"GS4:{code}"
        landmarks = [lm[0] for lm in (d.get('landmarks') or [])[:4] if lm]
        leaf = reg({
            'id': nid,
            'label': f"{code}: {d['title']}",
            'paper': 'GS4',
            'storeKey': 'upsc_gs4_atlas_v3_state',
            'storeId': code,
            'core': is_top15,
            'yield': int(d.get('marks_total') or 20),
            'quota': f"{'Sec B Case Archetype' if is_sec_b else ('Top-15 Core' if is_top15 else 'Sec A Breadth')} · {d.get('pyq_count', 0)} PYQs",
            'anchors': [clean_anchor(x) for x in (landmarks + ([d['arc_strip']] if d.get('arc_strip') else []))],
            'summary': clean_anchor((d.get('intuition') or [''])[0], 320),
            'blueprint': (
                'Sec B (15m/4p): 2-Line Ethical Principle Hook -> Exact Prompt Sub-Parts (or Stakeholders/Dilemmas/Options) -> Phased Officer Action -> Systemic SOP'
                if is_sec_b else
                'Sec A (6.8m/2p): Crisp Definition/Statute -> Prompt-Matched Sub-heads -> 2 Fresh Indian IAS/Civic Examples -> Constitutional/Golden-Mean Close'
            ),
            'dossierUrl': f"../ethics/?topic={code}",
            'arenaPrompt': f"[GS4 {code}] {d['title']}",
            'arenaDur': 900 if is_sec_b else 420,
        })
        if is_sec_b:
            sec_b.append(leaf)
        elif is_top15:
            sec_a_core.append(leaf)
        else:
            sec_a_ext.append(leaf)

    quote_leaf = reg({
        'id': 'GS4:QUOTE_BANK',
        'label': f'Permanent Quote Bank ({len(eth_quotes)} Quotes)',
        'paper': 'GS4',
        'core': True,
        'yield': 40,
        'quota': '20-40m/yr guaranteed Quote Questions',
        'anchors': [f"{q['t']}: {q['q']}" for q in eth_quotes[:6]],
        'summary': 'Curated quotes from Gandhi, Kant, Aristotle, Buddha, Ambedkar, Kautilya, Rawls, Vivekananda mapped to administrative dilemmas.',
        'blueprint': 'Unpack Quote Core -> Contrast Opposite View -> 2 Indian Administrative Examples -> Constitutional/Nolan Synthesis.',
        'dossierUrl': '../ethics/',
        'arenaPrompt': '[GS4 Quote] Means are to ends what the seed is to the tree.',
        'arenaDur': 420,
    })

    eth_branch = reg({
        'id': 'BRANCH:GS4',
        'label': 'GS 4 Ethics (250m)',
        'paper': 'GS4',
        'core': True,
        'yield': 250,
        'quota': f"{len(eth_db.get('dossiers', []))} dossiers · 90m Sec B first (6x15m) + 90m Sec A (13x6.8m)",
        'children': [
            reg({'id': 'GS4:SECA_CORE', 'label': f'Sec A Core ({len(sec_a_core)})', 'paper': 'GS4', 'core': True, 'yield': 120, 'children': sec_a_core}),
            reg({'id': 'GS4:SECA_EXT', 'label': f'Sec A Extended ({len(sec_a_ext)})', 'paper': 'GS4', 'core': False, 'yield': 50, 'children': sec_a_ext}),
            reg({'id': 'GS4:SECB', 'label': f'Sec B Case Archetypes ({len(sec_b)})', 'paper': 'GS4', 'core': True, 'yield': 120, 'children': sec_b}),
            quote_leaf,
        ],
    })

    # 4. Essay (playbook/index.html -> DATA, PILLAR_CROSS)
    with open(os.path.join(REPO, 'playbook', 'index.html'), 'r', encoding='utf-8') as f:
        pb_html = f.read()
    pb_data = extract_js_literal(pb_html, 'DATA')
    pillar_cross = extract_js_literal(pb_html, 'PILLAR_CROSS')

    essay_core, essay_buf = [], []
    for p in pb_data.get('playbooks', []):
        rank = p.get('rank', 1)
        pid = p['id']
        is_core = rank <= 8
        nid = f"ESSAY:{pid}"
        leaf = reg({
            'id': nid,
            'label': f"P{rank:02d}: {p['title']}",
            'paper': 'Essay',
            'storeKey': 'upsc_essay_playbook_v1_mastery',
            'storeId': pid,
            'core': is_core,
            'yield': 125 if is_core else 60,
            'quota': f"{'Core-8 Orthogonal Pillar' if is_core else 'Buffer Pillar'} · {p.get('pyq_count', 0)} PYQs",
            'anchors': (p.get('quotes') or [])[:3] + (p.get('anchors') or [])[:3],
            'summary': p.get('thesis', ''),
            'blueprint': '90m/90m Medallion Split: 12m Skeleton -> Hook Anecdote -> 65% Thesis / 35% Antithesis Dialectic Arc -> Circular Conclusion.',
            'dossierUrl': f"../playbook/?pillar={pid}",
            'arenaPrompt': f"[Essay P{rank:02d}] {p['title']}",
            'arenaDur': 5400,
        })
        if is_core:
            essay_core.append(leaf)
        else:
            essay_buf.append(leaf)

    essay_branch = reg({
        'id': 'BRANCH:ESSAY',
        'label': 'Essay (250m)',
        'paper': 'Essay',
        'core': True,
        'yield': 250,
        'quota': f"{len(pb_data.get('playbooks', []))} pillars · Causal K=6-8 orthogonal pillars (90m/90m hard split)",
        'children': [
            reg({'id': 'ESSAY:CORE', 'label': f'Core 8 Pillars ({len(essay_core)})', 'paper': 'Essay', 'core': True, 'yield': 200, 'children': essay_core}),
            reg({'id': 'ESSAY:BUF', 'label': f'Safe Buffer Pillars ({len(essay_buf)})', 'paper': 'Essay', 'core': False, 'yield': 50, 'children': essay_buf}),
        ],
    })

    # 5. Built-in L1 Branch: Topper Answer Architecture (8 blueprints)
    arch_specs = [
        (
            'ARCH:GS1',
            'GS 1: Spatial-Chronological (10m: 7m/2p · 15m: 11m/3p)',
            'GS1',
            15,
            '10×10m + 10×15m = 250m (0 20-markers) · Target 115+',
            [
                'Draw maps/schematics ONLY to compress spatial/physical data (skip decorative bubble diagrams)',
                'Named artifacts, sites, treaties & concrete Indian anchors (e.g., Lothal, Sakhi App, GOAL, NFHS/PLFS)',
                "Neutral 'Thus...' synthesis close (never force a 2nd ARC policy ending on pure History/Physical Geo)",
            ],
            'GS 1 rewards spatial-chronological density and concrete named anchors over narrative prose. Visuals must compress geography or chronology, never repeat bullet words.',
            "1-line Keyword/Geo Hook -> Boxed Sub-heads matching prompt parts -> Map/Schematic (if spatial) -> Balanced 'Thus...' Synthesis Close.",
            '../forensics/',
            420,
        ),
        (
            'ARCH:GS2',
            'GS 2: Constitutional-Dialectical (10m: 7m/2p · 15m: 11m/3p)',
            'GS2',
            15,
            '10×10m + 10×15m = 250m (0 20-markers) · Target 125+',
            [
                'Line-1 Constitutional Article hook (Anudeep: Art. 312/153/324/262)',
                'Landmark SC judgment + 2-column Positives | Challenges table (Aditya Srivastava 132)',
                '2nd ARC / Punchhi / Sarkaria committee remedy + IR sketch map where geographic',
            ],
            'GS 2 is the highest-ceiling GS 1-3 paper (Vaishali Chopra 135, Aditya 132). Descriptive GS 1 prose without Articles, SC cases, and two-sided balance caps at ~90.',
            'Line-1 Article / SC Case Hook -> 2-Column Dialectical Matrix (Mandate vs Friction) -> Federal/IR Visual (if needed) -> 2nd ARC Way Forward.',
            '../forensics/',
            660,
        ),
        (
            'ARCH:GS3',
            'GS 3: Quantitative-Causal (10m: 7m/2p · 15m: 11m/3p)',
            'GS3',
            15,
            '10×10m + 10×15m = 250m · Harshest ceiling (median 88; target 105+)',
            [
                'Line-1 hard metric (Economic Survey / Budget / RBI / NITI Aayog / NDMA)',
                'Causal arrow chain (Driver -> Bottleneck -> Policy Lever) & border/security maps',
                'Define the technical S&T mechanism in 2 lines first before listing applications',
            ],
            'Only 8.5% of recent toppers cross 100 in GS 3. Breaking the ceiling requires hard numbers, causal chains, and zero generic newspaper-editorial prose.',
            'Quantified Metric Hook -> Causal Chain (Drivers / Bottlenecks / Tech-Policy Lever) -> Value-Chain or Border Map -> Measurable Target Close.',
            '../forensics/',
            660,
        ),
        (
            'ARCH:GS4A',
            'GS 4 Sec A: Theory & Quotes (13×10m · 6.8m/2p)',
            'GS4',
            10,
            '13×10m = 130m (90 min parity cap) · Ethics Target 135+',
            [
                'Operational definition + statutory/constitutional anchor in 2 lines (e.g., MTP Act, Art. 21)',
                'Fresh personal bank of real Indian IAS/IPS/civic examples; skip decorative buzzword flowcharts',
                'Quotes (3×10m): Unpack core -> Contrast opposite view -> 2 Indian governance examples',
            ],
            'Ethics delivers the widest GS rank swing (+40-55m). Clean underlined sub-heads with concrete legal/administrative anchors consistently outscore cluttered diagrams.',
            'Crisp Definition/Statute -> Prompt-Matched Sub-heads -> 2 Fresh Indian IAS/Civic Examples -> Constitutional/Golden-Mean Synthesis.',
            '../ethics/',
            420,
        ),
        (
            'ARCH:GS4B',
            'GS 4 Sec B: 20-Mark Case Studies (6×20m · 15m/4p)',
            'GS4',
            20,
            "6×20m = 120m (90 min parity cap — UPSC's GS 20-markers!) · Hard 15m/case",
            [
                'Adaptive toolkit: mirror exact prompt demand (skip Stakeholders/Options if prompt asks directly for a triage order or action plan)',
                "Write as a pragmatic IAS officer — never a saint ('I would resign') or fence-sitter",
                'Combine immediate crisis containment with medium-term systemic SOP (2nd ARC / Nolan)',
            ],
            'Strict 90m/90m parity and a hard 15-minute cap per 20-mark case study prevent the #1 Ethics killer: rushing Cases 5 and 6. Adapt structure to the exact sub-parts asked.',
            '2-Line Ethical Principle Hook -> Exact Prompt Sub-Parts (or Stakeholders/Dilemmas/Options) -> Phased Officer Action -> Systemic SOP.',
            '../ethics/',
            900,
        ),
        (
            'ARCH:ESSAY',
            'Essay: Philosophical Dialectic Arc (2×125m · 90m each)',
            'Essay',
            125,
            '2×125m = 250m (1,000-1,200w each) · Target 135+',
            [
                '3m Pick + 12m Skeleton before writing a single word',
                'Natural flowing paragraph transitions — avoid robotic numbered PESTEL checklists',
                '65% Thesis / 35% Antithesis & Limits + Circular Return to opening anecdote',
            ],
            "Post-2020 philosophical aphorisms penalized mechanical PESTEL checklists. Top 140+ essays unpack the metaphor's tension across personal, societal, and civilizational scales.",
            'Vivid Anecdote Hook -> Metaphor Unpacking -> Multi-Scale Dialectic (65/35 Thesis/Antithesis) -> Circular Return Close.',
            '../playbook/',
            5400,
        ),
        (
            'ARCH:PSYCH1',
            'Psychology P1: Foundations (10m: 7.5m · 15m: 11m · 20m: 14m)',
            'Psych',
            20,
            'Q1/Q5 10×10m + Optional 20+15+15 blocks = 250m · 0.72 min/mark',
            [
                'Anuraj Jain (333) stopwatch: 7.5m/10m, 11m/15m, 14m/20m (never overwrite 10m past 150w)',
                'Empirical researcher + year + finding stack (Mittali Sethi 302 chapter-front ledgers)',
                'Smarak Swain / Ciccarelli curves & schematics + methodological/cultural critique',
            ],
            'Evaluators are university professors. Compounding +0.5 to +1.0 mark across all 19 sub-questions via precision terminology and empirical curves unlocks 300+.',
            'Operational Definition + Theorist -> Core Mechanism/Studies + Curve/Schematic -> Critical Evaluation (Validity/Culture) -> Applied Bridge.',
            '../',
            660,
        ),
        (
            'ARCH:PSYCH2',
            'Psychology P2: Applied India — Anti-GS-ification (10m/15m/20m)',
            'Psych',
            20,
            'Q1/Q5 10×10m + Optional 15+15+20 blocks = 250m · Target 155+',
            [
                "Kill 'GS-ification' (#1 <230 killer): use psychological constructs, never generic policy essays",
                'Indian field anchors: Durganand Sinha, Sudhir Kakar, Girishwar Misra, NIMHANS, Class 11-12 NCERT',
                'Explicit Paper 1 -> Paper 2 vertical linking (e.g., operant conditioning -> social change)',
            ],
            'Paper 2 separates 300+ rankers from <230 failures. Every Indian social/clinical issue must be diagnosed through named psychological mechanisms and Indian studies.',
            'Psychological Construct Framing -> Paper 1 Theory Link -> Indian Empirical Anchor (Sinha/Kakar/NIMHANS) -> Evidence-Based Intervention.',
            '../',
            840,
        ),
    ]
    arch_children = [
        reg({
            'id': aid, 'label': lbl, 'paper': pap, 'core': True, 'yield': yld,
            'quota': quota,
            'anchors': anchors,
            'summary': summary, 'blueprint': bp, 'dossierUrl': url,
            'arenaPrompt': f"[Blueprint] {lbl}", 'arenaDur': dur,
        })
        for aid, lbl, pap, yld, quota, anchors, summary, bp, url, dur in arch_specs
    ]
    arch_branch = reg({
        'id': 'BRANCH:ARCH',
        'label': 'Topper Answer Architecture (8)',
        'paper': 'Arch',
        'core': True,
        'yield': 100,
        'quota': '8 Mandatory Paper-Specific Blueprints',
        'children': arch_children,
    })

    tree = reg({
        'id': 'ROOT',
        'label': 'UPSC CSE 2028 Mains Brain',
        'paper': 'Root',
        'core': True,
        'yield': 1750,
        'quota': 'Target 908.6-924 / 1,750 Written Mains',
        'children': [
            essay_branch,
            gs_paper_branches['GS1'],
            gs_paper_branches['GS2'],
            gs_paper_branches['GS3'],
            eth_branch,
            psych_p1_branch,
            psych_p2_branch,
            arch_branch,
        ],
    })

    # 6. Cross-paper Synapse Edges
    seen_edges = set()

    def add_edge(src, dst, label):
        if src in nodes_by_id and dst in nodes_by_id and src != dst:
            key = tuple(sorted([src, dst])) + (label,)
            if key not in seen_edges:
                seen_edges.add(key)
                edges.append({'source': src, 'target': dst, 'label': label})

    # From PILLAR_CROSS in playbook
    rank_to_pid = {p['rank']: f"ESSAY:{p['id']}" for p in pb_data.get('playbooks', [])}
    for r_str, links in pillar_cross.items():
        e_id = rank_to_pid.get(int(r_str))
        if not e_id:
            continue
        for code, _ in links.get('gs4', []):
            add_edge(e_id, f"GS4:{code}", 'Essay <-> GS4 Bridge')
        for pid, _ in links.get('psych', []):
            add_edge(e_id, pid, 'Essay <-> Psych Bridge')

    # Concept/keyword bridges across Psych <-> GS4 <-> Essay <-> GS1-3
    concept_groups = [
        ('Attitude & Persuasion', ['attitude', 'persuasion', 'nudge', 'prejudice']),
        ('Emotional Intelligence', ['emotional intelligence', 'empathy', 'compassion']),
        ('Cognitive Bias & Decision', ['bias', 'heuristic', 'decision', 'problem solving', 'bounded']),
        ('Social Influence & Conformity', ['social influence', 'conformity', 'obedience', 'milgram', 'asch']),
        ('Inequality, Caste & Gender', ['gender', 'women', 'caste', 'poverty', 'disadvantaged', 'inclusion']),
        ('Technology, AI & Attention', ['digital', 'media', 'ai', 'cyber', 'attention', 'internet']),
        ('Leadership & Motivation', ['leadership', 'motivation', 'work', 'organization', 'aptitude']),
        ('Constitutional Morality & Justice', ['constitutional morality', 'justice', 'secular', 'rights', 'probity']),
    ]
    all_leaves = [nid for nid, nd in nodes_by_id.items() if nd.get('dossierUrl')]
    for cname, kws in concept_groups:
        by_paper = {}
        for nid in all_leaves:
            nd = nodes_by_id[nid]
            blob = (nd.get('label', '') + ' ' + nd.get('summary', '')).lower()
            if any(kw in blob for kw in kws):
                by_paper.setdefault(nd['paper'], []).append(nid)
        papers = list(by_paper.keys())
        for i in range(len(papers)):
            for j in range(i + 1, len(papers)):
                for s in by_paper[papers[i]][:2]:
                    for d in by_paper[papers[j]][:2]:
                        add_edge(s, d, cname)

    out_dir = os.path.join(REPO, 'brain')
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, 'graph-data.js')
    payload = {'tree': tree, 'nodesById': nodes_by_id, 'edges': edges}
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write('window.BRAIN_DATA = ' + json.dumps(payload, ensure_ascii=False) + ';\n')

    print(f"Generated {out_path}: {len(nodes_by_id)} nodes, {len(edges)} cross-paper edges.")


if __name__ == '__main__':
    main()
