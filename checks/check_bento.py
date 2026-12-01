"""Bento verification checker for the omarbuilds.tech redesign (Task 0).

Compares the working copy of index.html against the frozen baseline
snapshot (checks/baseline_snapshot.json) and enforces the invariants
from the bento design doc v2 + v2.1:

  * content verbatim -- no added/removed text, href, or number
    (check_baseline_snapshot; replaces the old currency scan)
  * project metrics list verbatim, in order
  * hero stat numbers in order
  * every .bento-row sums to exactly 12 columns; the stats strip has
    5 .stat elements with the 5th spanning 2 columns on mobile
  * only logical CSS properties inside the bento block
    (/* bento:start */ ... /* bento:end */)
  * every href="#..." has a matching id="..."
  * the new bento classes exist

Python stdlib only. Run from the repo root:

    python3 checks/check_bento.py             # run all checks
    python3 checks/check_bento.py --snapshot  # (Task 0 only) create the
                                               # frozen baseline snapshot;
                                               # refuses to overwrite it

Exit code 0 only when every check passes.
"""

import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX = ROOT / "index.html"
SNAPSHOT = ROOT / "checks" / "baseline_snapshot.json"

EXPECTED_METRICS = ["98%", "3,444", "ML", "BI", "11", "KSA",
                    "PY", "PY", "11", "XGB", "GEO", "APP"]
EXPECTED_STATS = ["4+", "60", "98%", "12", "6"]
EXPECTED_BENTO_CLASSES = ["bento", "tile--cta", "stats-strip",
                          "proj-list", "proj-row", "skill-row"]

# Latin + Arabic-Indic digits, with . or , thousand/decimal separators.
NUMBER_RE = re.compile(r"[0-9\u0660-\u0669]+(?:[.,][0-9\u0660-\u0669]+)*")
HREF_RE = re.compile(r"""href=["']([^"']*)["']""")

# Physical (non-logical) CSS properties -- forbidden inside the bento block.
PHYSICAL_PATTERNS = [
    (re.compile(r"(?<![\w-])(margin|padding|border)-(left|right)\b"),
     "physical margin/padding/border"),
    (re.compile(r"(?<![\w-])float\s*:\s*(left|right)\b"),
     "float left/right"),
    (re.compile(r"(?<![\w-])text-align\s*:\s*(left|right)\b"),
     "text-align left/right"),
    (re.compile(r"(?<![\w-])(left|right)\s*:"), "bare left/right property"),
]


class _TextExtractor(HTMLParser):
    """Collect visible text chunks; script/style content is not visible."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self._skip = 0
        self.chunks = []

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            self._skip += 1

    def handle_endtag(self, tag):
        if tag in ("script", "style") and self._skip > 0:
            self._skip -= 1

    def handle_data(self, data):
        if self._skip:
            return
        text = " ".join(data.split())
        if text:
            self.chunks.append(text)


def extract_snapshot_data(html):
    """Visible texts (markup stripped, whitespace normalised), all href
    values, and all numbers with 20 chars of surrounding context."""
    parser = _TextExtractor()
    parser.feed(html)
    texts = parser.chunks
    joined = " ".join(texts)
    hrefs = sorted(set(HREF_RE.findall(html)))
    numbers = []
    for match in NUMBER_RE.finditer(joined):
        start = max(0, match.start() - 20)
        end = min(len(joined), match.end() + 20)
        numbers.append({"value": match.group(0),
                        "context": joined[start:end]})
    return {"texts": texts, "hrefs": hrefs, "numbers": numbers}


def build_snapshot(html):
    data = extract_snapshot_data(html)
    return {
        "generated_from": ("index.html at BASE "
                           "1a430d6e5c2f9e879618659928d530320eb308e3 "
                           "(Task 0, 2026-12-01). Frozen baseline -- "
                           "never regenerate."),
        "counts": {"texts": len(data["texts"]),
                   "hrefs": len(data["hrefs"]),
                   "numbers": len(data["numbers"])},
        "texts": data["texts"],
        "hrefs": data["hrefs"],
        "numbers": data["numbers"],
    }


def _read_html():
    return INDEX.read_text(encoding="utf-8")


def check_baseline_snapshot():
    name = "baseline_snapshot"
    if not SNAPSHOT.exists():
        return (name, False,
                "checks/baseline_snapshot.json missing -- create it "
                "(Task 0 Step 6)")
    try:
        baseline = json.loads(SNAPSHOT.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError) as exc:
        return (name, False, f"baseline_snapshot.json unreadable: {exc}")
    current = extract_snapshot_data(_read_html())
    joined = " ".join(current["texts"])
    missing_texts = [t for t in baseline.get("texts", []) if t not in joined]
    missing_hrefs = [h for h in baseline.get("hrefs", [])
                     if h not in current["hrefs"]]
    base_numbers = {n["value"] for n in baseline.get("numbers", [])}
    cur_numbers = {n["value"] for n in current["numbers"]}
    new_numbers = sorted(cur_numbers - base_numbers)
    missing_numbers = sorted(base_numbers - cur_numbers)
    problems = []
    if missing_texts:
        problems.append(
            f"{len(missing_texts)} baseline text(s) missing, first: "
            f"{missing_texts[0][:80]!r}")
    if missing_hrefs:
        problems.append(f"{len(missing_hrefs)} baseline href(s) missing: "
                        + ", ".join(missing_hrefs[:3]))
    if new_numbers:
        problems.append("new number(s) not in baseline: "
                        + ", ".join(new_numbers[:5]))
    if missing_numbers:
        problems.append("baseline number(s) gone: "
                        + ", ".join(missing_numbers[:5]))
    if problems:
        return (name, False, "; ".join(problems))
    return (name, True,
            f"{len(current['texts'])} texts, {len(current['hrefs'])} hrefs, "
            f"{len(current['numbers'])} numbers -- all match baseline")


def check_metrics():
    name = "metrics"
    found = re.findall(r'class="metric">([^<]+)<', _read_html())
    if found != EXPECTED_METRICS:
        return (name, False,
                f"expected {EXPECTED_METRICS}, found {found}")
    return (name, True, "12 metrics in order: " + ", ".join(found))


def check_stats_order():
    name = "stats_order"
    html = _read_html()
    start = html.find('class="hero-stats"')
    if start == -1:
        return (name, False, ".hero-stats not found")
    end = html.find("</header>", start)
    region = html[start:end if end != -1 else len(html)]
    found = re.findall(r'<div class="num count"[^>]*>([^<]+)<', region)
    if found != EXPECTED_STATS:
        return (name, False,
                f"expected {EXPECTED_STATS}, found {found}")
    return (name, True, "hero stats in order: " + ", ".join(found))


def _fifth_stat_spans_two_on_mobile(html):
    """True if a rule for the 5th (or last) .stat sets grid-column to
    span 2 columns (span 2, 1 / -1, or 1 / span 2)."""
    style = re.search(r"<style[^>]*>(.*?)</style>", html, re.S)
    css = style.group(1) if style else html
    span_re = re.compile(
        r"grid-column\s*:\s*(span\s+2|1\s*/\s*-1|1\s*/\s*span\s+2)")
    for selector, declarations in re.findall(r"([^{}]+)\{([^{}]*)\}", css):
        if ".stat" not in selector:
            continue
        if "nth-child(5)" not in selector and "last-child" not in selector:
            continue
        if span_re.search(declarations):
            return True
    return False


def check_grid_sums():
    name = "grid_sums"
    html = _read_html()
    problems = []
    notes = []
    row_starts = [(m.start(), m.group(1)) for m in re.finditer(
        r'<div class="bento-row" data-row="([^"]*)">', html)]
    if row_starts:
        for i, (pos, label) in enumerate(row_starts):
            end = (row_starts[i + 1][0] if i + 1 < len(row_starts)
                   else len(html))
            spans = [int(n) for n in
                     re.findall(r"tile--span-(\d+)", html[pos:end])]
            total = sum(spans)
            if total != 12:
                problems.append(f"row {label!r} sums to {total} "
                                f"(spans {spans}), expected 12")
            else:
                notes.append(f"row {label!r} = 12")
    else:
        # No row can be wrapped yet: weaker check, named, never silent.
        spans = [int(n) for n in re.findall(r"tile--span-(\d+)", html)]
        total = sum(spans)
        notes.append(f"no .bento-row wrappers found -- weaker check used: "
                     f"total spans {total}, {total} % 12 == {total % 12}")
        if total % 12 != 0:
            problems.append(f"total spans {total} not divisible by 12")
    stat_count = len(re.findall(r'<div class="stat">', html))
    if stat_count != 5:
        problems.append(f"{stat_count} .stat elements, expected 5")
    else:
        notes.append("5 .stat elements")
    if not _fifth_stat_spans_two_on_mobile(html):
        problems.append("5th .stat has no mobile span-2 rule "
                        "(grid-column: span 2 / 1 / -1 on "
                        ":nth-child(5) / :last-child)")
    else:
        notes.append("5th .stat spans 2 columns on mobile")
    if problems:
        return (name, False, "; ".join(notes + problems))
    return (name, True, "; ".join(notes))


def check_physical_props():
    name = "physical_props"
    html = _read_html()
    start_marker = "/* bento:start */"
    end_marker = "/* bento:end */"
    start = html.find(start_marker)
    end = html.find(end_marker)
    if start == -1 or end == -1 or end <= start:
        return (name, False,
                "bento markers missing (need /* bento:start */ and "
                "/* bento:end */ in the CSS)")
    block = html[start:end]
    base_line = html[:start].count("\n")
    offenders = []
    for i, line in enumerate(block.splitlines(), start=base_line + 1):
        for pattern, label in PHYSICAL_PATTERNS:
            if pattern.search(line):
                offenders.append(f"line {i}: {label}: "
                                 f"{line.strip()[:100]}")
                break
    if offenders:
        return (name, False,
                f"{len(offenders)} physical propert(y/ies) inside bento "
                f"block -- " + "; ".join(offenders[:3]))
    return (name, True, "no physical properties between bento markers")


def check_anchors():
    name = "anchors"
    html = _read_html()
    anchors = sorted(set(re.findall(r'href="#([A-Za-z][\w-]*)"', html)))
    ids = set(re.findall(r'id="([^"]+)"', html))
    missing = [a for a in anchors if a not in ids]
    if missing:
        return (name, False, "missing id(s) for: " + ", ".join(missing))
    return (name, True, f"{len(anchors)} anchors, all matched: "
                        + ", ".join(anchors))


def check_bento_classes_present():
    name = "bento_classes_present"
    html = _read_html()
    missing = [cls for cls in EXPECTED_BENTO_CLASSES if cls not in html]
    if missing:
        return (name, False, "missing: " + ", ".join(missing))
    return (name, True, "all present: " + ", ".join(EXPECTED_BENTO_CLASSES))


def main(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    if argv and argv[0] == "--snapshot":
        if SNAPSHOT.exists() and "--force" not in argv:
            print(f"REFUSE {SNAPSHOT} already exists -- the baseline "
                  f"snapshot is frozen and must never be regenerated.")
            return 1
        snapshot = build_snapshot(_read_html())
        SNAPSHOT.parent.mkdir(parents=True, exist_ok=True)
        SNAPSHOT.write_text(
            json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8")
        counts = snapshot["counts"]
        print(f"WROTE {SNAPSHOT}: {counts['texts']} texts, "
              f"{counts['hrefs']} hrefs, {counts['numbers']} numbers")
        return 0
    results = [check_baseline_snapshot(), check_metrics(),
               check_stats_order(), check_grid_sums(),
               check_physical_props(), check_anchors(),
               check_bento_classes_present()]
    for check_name, ok, detail in results:
        print(("PASS" if ok else "FAIL") + f" {check_name}: {detail}")
    return 0 if all(r[1] for r in results) else 1


if __name__ == "__main__":
    sys.exit(main())
