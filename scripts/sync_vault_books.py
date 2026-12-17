import json
import os
import re

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VAULT_HTML = os.path.join(REPO, "vault", "index.html")
GS123_HTML = os.path.join(REPO, "gs123", "index.html")

NCERT_DIR = os.path.join(REPO, "vault", "downloads", "textbooks_ncert")
PRELIMS_DIR = os.path.join(REPO, "vault", "downloads", "prelims_pyqs")
STD_DIR = os.path.join(REPO, "vault", "downloads", "standard_books")


def scan_pdfs(folder, rel_prefix):
    if not os.path.isdir(folder):
        return []
    out = []
    for fn in sorted(os.listdir(folder)):
        if not fn.lower().endswith(".pdf"):
            continue
        fp = os.path.join(folder, fn)
        sz_bytes = os.path.getsize(fp)
        if sz_bytes <= 0:
            continue
        sz_mb = sz_bytes / (1024 * 1024)
        if sz_mb > 95:
            print(f"WARNING (>95 MB GitHub limit): {rel_prefix}/{fn} ({sz_mb:.2f} MB)")
        rel = f"{rel_prefix}/{fn}"
        out.append({
            "name": fn,
            "path": f"../{rel}",
            "rel": rel,
            "ext": "pdf",
            "size_kb": round(sz_bytes / 1024.0, 1),
        })
    return out


def main():
    ncerts = scan_pdfs(NCERT_DIR, "vault/downloads/textbooks_ncert")
    prelims = scan_pdfs(PRELIMS_DIR, "vault/downloads/prelims_pyqs")
    std_books = scan_pdfs(STD_DIR, "vault/downloads/standard_books")

    with open(VAULT_HTML, "r", encoding="utf-8") as f:
        vh = f.read()

    m = re.search(r"const VAULT = (\[.*?\]);", vh)
    assert m, "const VAULT not found in vault/index.html"
    vault = json.loads(m.group(1))

    # Remove previous auto-synced sections for idempotency
    vault = [s for s in vault if s.get("id") not in ("gs123-textbooks", "prelims-pyqs")]

    tb_subgroups = [{"name": f"Official GS NCERTs ({len(ncerts)})", "files": ncerts}]
    if std_books:
        tb_subgroups.append({"name": f"Standard Reference Books ({len(std_books)})", "files": std_books})
    else:
        tb_subgroups.append({"name": "Standard Reference Books (Drop PDFs in vault/downloads/standard_books/)", "files": []})

    tb_sec = {
        "id": "gs123-textbooks",
        "title": "GS 1-3 & Prelims Textbooks",
        "count": len(ncerts) + len(std_books),
        "subgroups": tb_subgroups,
    }
    pyq_sec = {
        "id": "prelims-pyqs",
        "title": "Prelims PYQs & Official Keys (2015-2026)",
        "count": len(prelims),
        "subgroups": [{"name": f"UPSC Prelims GS-I, CSAT & Official Keys ({len(prelims)})", "files": prelims}],
    }

    # Insert right after pyqs if present, else append
    idx = next((i + 1 for i, s in enumerate(vault) if s.get("id") == "pyqs"), len(vault))
    vault.insert(idx, pyq_sec)
    vault.insert(idx, tb_sec)

    new_vault_json = json.dumps(vault, ensure_ascii=False)
    vh = vh[:m.start(1)] + new_vault_json + vh[m.end(1):]

    # Ensure enough COLORS for all sections
    vh = vh.replace(
        "const COLORS = ['#141414','#991b1b','#1d4ed8','#047857','#b45309','#6d28d9','#0f766e','#be185d','#4b5563'];",
        "const COLORS = ['#141414','#991b1b','#1d4ed8','#047857','#b45309','#6d28d9','#0f766e','#be185d','#4b5563','#1f3a5f','#9a3412'];",
    )

    # Update filter pills in .controls idempotently
    vh = re.sub(r'<button class="pill" data-sec="(?:gs123-textbooks|prelims-pyqs)">.*?</button>', "", vh)
    pill_anchor = '<button class="pill" data-sec="pyqs">'
    m_pill = re.search(r'<button class="pill" data-sec="pyqs">.*?</button>', vh)
    new_pills = (
        f'<button class="pill" data-sec="gs123-textbooks">GS 1-3 &amp; Prelims Textbooks ({tb_sec["count"]})</button>'
        f'<button class="pill" data-sec="prelims-pyqs">Prelims PYQs &amp; Keys ({pyq_sec["count"]})</button>'
    )
    if m_pill:
        vh = vh[:m_pill.end()] + new_pills + vh[m_pill.end():]

    with open(VAULT_HTML, "w", encoding="utf-8") as f:
        f.write(vh)

    # Sync STANDARD_BOOKS into gs123/index.html if placeholder exists
    if os.path.exists(GS123_HTML):
        with open(GS123_HTML, "r", encoding="utf-8") as f:
            gh = f.read()
        std_list = [{"name": x["name"], "path": x["path"]} for x in std_books]
        gh_new, n_sub = re.subn(
            r"const STANDARD_BOOKS = \[.*?\];",
            f"const STANDARD_BOOKS = {json.dumps(std_list, ensure_ascii=False)};",
            gh,
        )
        if n_sub:
            with open(GS123_HTML, "w", encoding="utf-8") as f:
                f.write(gh_new)

    total_files = sum(s["count"] for s in vault)
    print(f"Synced Vault: NCERTs={len(ncerts)}, Prelims={len(prelims)}, StandardBooks={len(std_books)}, TotalVaultFiles={total_files}")


if __name__ == "__main__":
    main()
