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
  * at tablet widths (701-900px) every visual line of every
    .bento-row sums to exactly 6 columns after the <=900px span
    remap (check_tablet_sums) -- a line closing short of 6 leaves a
    ragged empty column
  * a .bento with no .bento-row wrapper FAILS (strict from Task 2 --
    no fallback to the weaker total-spans check for that case), and
    a .bento-row nested inside another .bento-row is flagged, never
    silently merged into the outer row's total
  * a document-level <div> balance check -- every <div> must have a
    matching </div> (check_grid_sums / check_tablet_sums FAIL on any
    imbalance, so a single deleted close is caught even though the
    row sums still pass; the row parser alone cannot see it because
    an ancestor's close absorbs the deficit)
  * the hero CTA CSS from the post-Task-10 fix: .hero .tile--cta
    flex-centred on desktop, and the <=700px block shrinking
    .hero .wordmark below its desktop size (check_hero_cta_css)
  * the grid rules exist: .bento (12-col desktop / 6-col tablet /
    1-col mobile), the six pinned span classes, .tile--cta,
    .tile--hero (--tile-pad: 32px), .stats-strip (5-col desktop /
    2-col tablet/mobile, 5th .stat spanning 2)
  * only logical CSS properties inside the bento block
    (/* bento:start */ ... /* bento:end */)
  * every href="#..." has a matching id="..."
  * the new bento classes exist
  * the bento component tokens exist with the brief's values
    (Task 1), including the under-700px gap/pad overrides

Python stdlib only. Run from the repo root:

    python3 checks/check_bento.py             # run all checks
    python3 checks/check_bento.py --snapshot  # (Task 0 only) create the
                                               # frozen baseline snapshot;
                                               # refuses if it already
                                               # exists -- there is no
                                               # --force override

Exit code 0 only when every check passes.
"""

import json
import os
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

# Bento component tokens (Task 1) -- names Task 2+ consume exactly.
BENTO_TOKENS = ["--tile-bg", "--tile-border", "--tile-radius", "--tile-gap",
                "--tile-pad", "--cta-tile-bg", "--cta-tile-ink"]
# Brief-verbatim base values (Task 1 Step 3).
BENTO_TOKEN_VALUES = {
    "--tile-bg": "var(--s-surface)",
    "--tile-border": "var(--s-line)",
    "--tile-radius": "var(--p-radius-xl)",
    "--tile-gap": "24px",
    "--tile-pad": "24px",
    "--cta-tile-bg": "var(--p-green-800)",
    "--cta-tile-ink": "#F2F8F3",
}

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
    baseline_joined = " ".join(baseline.get("texts", []))
    baseline_hrefs = set(baseline.get("hrefs", []))
    missing_texts = [t for t in baseline.get("texts", []) if t not in joined]
    # New texts: each current chunk must occur in the baseline joined
    # visible text, so re-chunking words across elements still passes
    # while genuinely new words fail.
    new_texts = [t for t in current["texts"] if t not in baseline_joined]
    missing_hrefs = [h for h in baseline.get("hrefs", [])
                     if h not in current["hrefs"]]
    new_hrefs = sorted(set(current["hrefs"]) - baseline_hrefs)
    base_numbers = {n["value"] for n in baseline.get("numbers", [])}
    cur_numbers = {n["value"] for n in current["numbers"]}
    new_numbers = sorted(cur_numbers - base_numbers)
    missing_numbers = sorted(base_numbers - cur_numbers)
    problems = []
    if missing_texts:
        problems.append(
            f"{len(missing_texts)} baseline text(s) missing, first: "
            f"{missing_texts[0][:80]!r}")
    if new_texts:
        problems.append(
            f"{len(new_texts)} new text(s) not in baseline, first: "
            f"{new_texts[0][:80]!r}")
    if missing_hrefs:
        problems.append(f"{len(missing_hrefs)} baseline href(s) missing: "
                        + ", ".join(missing_hrefs[:3]))
    if new_hrefs:
        problems.append("new href(s) not in baseline: "
                        + ", ".join(new_hrefs[:3]))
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


def check_hero_bento():
    """Task 3: the hero is a .bento whose first tile in DOM is the
    hero tile (span 8, .tile--hero) and whose second tile is the CTA
    tile (span 4, .tile--cta). The profile links sit in a plain
    .links-strip below the bento, and the stats carry .stats-strip
    alongside .hero-stats (the JS count-up observer still finds
    .hero-stats). Class-attribute strings are matched, not bare
    substrings -- the bento CSS itself defines .tile--span-8 and
    .tile--cta, so a bare find would compare CSS positions."""
    name = "hero_bento"
    html = _read_html()
    problems = []
    hero = 'class="tile tile--span-8 tile--hero"'
    cta = 'class="tile tile--span-4 tile--cta"'
    hero_pos = html.find(hero)
    cta_pos = html.find(cta)
    if hero_pos == -1:
        problems.append(f"hero tile {hero} not found")
    if cta_pos == -1:
        problems.append(f"CTA tile {cta} not found")
    if hero_pos != -1 and cta_pos != -1 and hero_pos > cta_pos:
        problems.append("hero tile must come before the CTA tile in DOM "
                        "(DOM order = RTL visual order)")
    if 'class="bento-row" data-row="hero"' not in html:
        problems.append('hero bento row wrapper '
                        '<div class="bento-row" data-row="hero"> not found')
    if 'class="links-strip"' not in html:
        problems.append(".links-strip line below the bento not found")
    if 'class="hero-stats stats-strip"' not in html:
        problems.append('.hero-stats element must also carry .stats-strip '
                        '(class="hero-stats stats-strip")')
    if problems:
        return (name, False, "; ".join(problems))
    return (name, True,
            "hero tile tile--span-8 tile--hero first in DOM, CTA tile "
            "tile--span-4 tile--cta second; hero bento-row wrapped; "
            ".links-strip present; .hero-stats carries .stats-strip")


def check_about_services_experience_bento():
    """Task 4: about is 7+5 (text + facts), services is 7+5 (automation
    featured + data/ML), experience is 6+6 (Mawasem / Mostaql), each
    wrapped in its own .bento-row.

    Span counts are token-aware, not exact class-attribute strings:
    the tiles keep their semantic classes (svc featured / svc / exp /
    about-facts) because the existing descendant CSS (.svc h3,
    .svc ul, .exp .org, ...) depends on them -- an exact
    'class="tile tile--span-7"' match would force dropping those
    classes and lose the card/list styling. The row sums themselves
    are verified independently by check_grid_sums."""
    name = "about_services_experience_bento"
    html = _read_html()
    class_attrs = re.findall(r"""class=["']([^"']*)["']""", html)
    token_sets = [set(value.split()) for value in class_attrs]

    def count_span(span):
        return sum(1 for tokens in token_sets
                   if "tile" in tokens and f"tile--span-{span}" in tokens)
    problems = []
    span7 = count_span(7)
    span5 = count_span(5)
    span6 = count_span(6)
    if span7 < 2:
        problems.append(f"{span7} tile--span-7 tile(s), expected >= 2 "
                        f"(about text + automation service)")
    if span5 < 2:
        problems.append(f"{span5} tile--span-5 tile(s), expected >= 2 "
                        f"(about facts + data/ML service)")
    if span6 < 2:
        problems.append(f"{span6} tile--span-6 tile(s), expected >= 2 "
                        f"(Mawasem + Mostaql experience)")
    for row in ("about", "services", "experience"):
        if f'class="bento-row" data-row="{row}"' not in html:
            problems.append(f'bento row wrapper data-row="{row}" not found')
    if problems:
        return (name, False, "; ".join(problems))
    return (name, True,
            f"{span7} span-7 tiles, {span5} span-5 tiles, {span6} span-6 "
            f"tiles; bento rows about/services/experience wrapped")


def check_task4_review_fixes():
    """Task 4 fix round 1 (review I-1, I-2): the stylesheet
    reconciliation rules for the Task 4 tiles.

    I-1: `.exp.tile` restores the tile padding token and one
    consistent border on all four sides, and sits after
    `.exp:last-child` in the stylesheet so it wins at equal
    specificity (both are two-class selectors) -- including that
    rule's border-bottom.
    I-2: `.about-facts.tile` carries the 2-column facts layout in
    the stylesheet (column-gap token only) with a single-column
    fallback under the 700px bento mobile breakpoint, and no inline
    style remains on the facts tile."""
    name = "task4_review_fixes"
    html = _read_html()
    style_match = re.search(r"<style>(.*?)</style>", html, re.S)
    style = style_match.group(1) if style_match else ""
    problems = []

    exp_match = re.search(r"\.exp\.tile\s*\{([^}]*)\}", style)
    if not exp_match:
        problems.append(".exp.tile reconciliation rule not found")
    else:
        body = exp_match.group(1)
        if "padding: var(--tile-pad)" not in body:
            problems.append(".exp.tile does not restore padding "
                            "var(--tile-pad)")
        if "border: var(--p-border-1) solid var(--tile-border)" not in body:
            problems.append(".exp.tile does not set a single consistent "
                            "border var(--p-border-1) solid "
                            "var(--tile-border)")
        last_child_pos = style.find(".exp:last-child")
        if last_child_pos == -1 or exp_match.start() < last_child_pos:
            problems.append(".exp.tile must come after .exp:last-child "
                            "to win at equal specificity")

    facts_match = re.search(r"\.about-facts\.tile\s*\{([^}]*)\}", style)
    if not facts_match:
        problems.append(".about-facts.tile rule not found")
    else:
        body = facts_match.group(1)
        if "grid-template-columns: repeat(2, minmax(0, 1fr))" not in body:
            problems.append(".about-facts.tile is not 2-column on desktop")
        if "column-gap: var(--p-space-5)" not in body:
            problems.append(".about-facts.tile column-gap is not "
                            "var(--p-space-5)")
    if not re.search(
            r"@media\s*\(max-width:\s*700px\)\s*\{[^}]*"
            r"\.about-facts\.tile\s*\{[^}]*"
            r"grid-template-columns:\s*minmax\(0,\s*1fr\)", style):
        problems.append(".about-facts.tile has no single-column fallback "
                        "under 700px")
    for tag in re.findall(r"<[^>]*about-facts[^>]*>", html):
        if "style=" in tag:
            problems.append("facts tile still carries an inline style")
    if problems:
        return (name, False, "; ".join(problems))
    return (name, True,
            ".exp.tile restores tile padding + one border, after "
            ".exp:last-child; .about-facts.tile is 2-col desktop / "
            "1-col under 700px with no inline style")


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
    # Token-aware: the .hero-stats element also carries .stats-strip
    # (Task 3 ruling b), so match a class attribute containing the
    # hero-stats token instead of the exact class="hero-stats" string.
    match = re.search(r'class="[^"]*\bhero-stats\b[^"]*"', html)
    if match is None:
        return (name, False, ".hero-stats not found")
    start = match.start()
    end = html.find("</header>", start)
    region = html[start:end if end != -1 else len(html)]
    found = re.findall(r'<div class="num count"[^>]*>([^<]+)<', region)
    if found != EXPECTED_STATS:
        return (name, False,
                f"expected {EXPECTED_STATS}, found {found}")
    return (name, True, "hero stats in order: " + ", ".join(found))


def _media_blocks(css):
    """Yield the inner text of every @media block in css, brace-matched."""
    blocks = []
    for match in re.finditer(r"@media\b", css):
        open_brace = css.find("{", match.start())
        if open_brace == -1:
            continue
        depth = 1
        i = open_brace + 1
        while i < len(css) and depth:
            if css[i] == "{":
                depth += 1
            elif css[i] == "}":
                depth -= 1
            i += 1
        blocks.append(css[open_brace + 1:i - 1])
    return blocks


def _media_inner(css, max_width):
    """Inner text of the first @media (max-width: <max_width>px) block
    in css, brace-matched; None when no such block exists."""
    for match in re.finditer(
            r"@media\s*\([^)]*max-width:\s*(\d+)px[^)]*\)", css):
        if int(match.group(1)) != max_width:
            continue
        open_brace = css.find("{", match.start())
        if open_brace == -1:
            continue
        depth = 1
        i = open_brace + 1
        while i < len(css) and depth:
            if css[i] == "{":
                depth += 1
            elif css[i] == "}":
                depth -= 1
            i += 1
        return css[open_brace + 1:i - 1]
    return None


def _bento_block(html):
    """CSS between /* bento:start */ and /* bento:end */; empty string
    when the markers are missing."""
    start_marker = "/* bento:start */"
    end_marker = "/* bento:end */"
    start = html.find(start_marker)
    end = html.find(end_marker)
    if start == -1 or end == -1 or end <= start:
        return ""
    return html[start:end]


def _fifth_stat_spans_two_on_mobile(html):
    """True if a rule for the 5th (or last) .stat, inside an @media
    block, sets grid-column to span 2 columns (span 2, 1 / -1, or
    1 / span 2). A desktop-only (non-@media) rule does not count."""
    span_re = re.compile(
        r"grid-column\s*:\s*(span\s+2|1\s*/\s*-1|1\s*/\s*span\s+2)")
    for style in re.findall(r"<style[^>]*>(.*?)</style>", html, re.S):
        for css in _media_blocks(style):
            for selector, declarations in re.findall(
                    r"([^{}]+)\{([^{}]*)\}", css):
                if ".stat" not in selector:
                    continue
                if ("nth-child(5)" not in selector
                        and "last-child" not in selector):
                    continue
                if span_re.search(declarations):
                    return True
    return False


class _BentoRowParser(HTMLParser):
    """Collect tile--span-N values per .bento-row, bounded by each
    row's matching closing </div> (tracked via <div> depth). Markup
    after a row's close is never absorbed into that row. A .bento-row
    nested inside another .bento-row is recorded in .nested as
    (outer_label, nested_label) and its spans are NOT collected into
    the outer row's total -- nested rows are flagged, never merged.
    A row still open at end of document is recorded in .unclosed as
    (label, spans) by close() -- it must FAIL, never be silently
    discarded (final-review I-4: an unclosed row's spans were never
    summed, so a broken row passed grid_sums)."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.rows = []  # [(label, [spans])]
        self.nested = []  # [(outer_label, nested_label)]
        self.unclosed = []  # [(label, [spans])] still open at EOF
        self._label = None
        self._depth = 0
        self._spans = []
        self._nested_depth = 0

    def close(self):
        if self._label is not None:
            self.unclosed.append((self._label, list(self._spans)))
            self._label = None
            self._spans = []
        super().close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get("class", "").split()
        if self._label is None:
            if tag == "div" and "bento-row" in classes:
                self._label = attrs.get("data-row", "")
                self._depth = 1
                self._spans = []
                self._nested_depth = 0
            return
        if tag == "div":
            self._depth += 1
            if "bento-row" in classes:
                if self._nested_depth == 0:
                    self.nested.append((self._label,
                                        attrs.get("data-row", "")))
                self._nested_depth += 1
            elif self._nested_depth > 0:
                self._nested_depth += 1
        if self._nested_depth > 0:
            return
        for cls in classes:
            match = re.fullmatch(r"tile--span-(\d+)", cls)
            if match:
                self._spans.append(int(match.group(1)))

    def handle_endtag(self, tag):
        if self._label is not None and tag == "div":
            self._depth -= 1
            if self._nested_depth > 0:
                self._nested_depth -= 1
            if self._depth == 0:
                self.rows.append((self._label, self._spans))
                self._label = None
                self._spans = []


class _BentoWrapperParser(HTMLParser):
    """Count .bento elements that have no .bento-row descendant.

    Tracks every open element on a stack; when a .bento-row starts,
    every enclosing .bento ancestor is marked as wrapped. A .bento
    is unwrapped when its closing tag is reached (or the document
    ends) with no .bento-row seen inside it. This is independent of
    how many wrapped rows exist elsewhere in the document -- a stray
    unwrapped .bento coexisting with wrapped rows is still flagged.
    """

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []  # [{"tag", "bento", "has_row"}]
        self.bento_total = 0
        self.unwrapped = 0

    def handle_starttag(self, tag, attrs):
        classes = dict(attrs).get("class", "").split()
        is_bento = "bento" in classes
        is_row = "bento-row" in classes
        if is_row:
            for entry in self.stack:
                if entry["bento"]:
                    entry["has_row"] = True
        if is_bento:
            self.bento_total += 1
        self.stack.append({"tag": tag, "bento": is_bento,
                           "has_row": is_bento and is_row})

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i]["tag"] == tag:
                popped = self.stack[i:]
                del self.stack[i:]
                for entry in popped:
                    if entry["bento"] and not entry["has_row"]:
                        self.unwrapped += 1
                break

    def finish(self):
        """Count any .bento left open at end of document as unwrapped
        when it saw no .bento-row descendant."""
        for entry in self.stack:
            if entry["bento"] and not entry["has_row"]:
                self.unwrapped += 1
        self.stack = []


class _DivBalanceParser(HTMLParser):
    """Document-level <div> balance: every <div> must have a matching
    </div> somewhere later in the document.

    Counts <div> opens minus </div> closes over the whole document.
    A nonzero depth at EOF (a deleted close, or truncation with divs
    still open) or a negative depth at any point (a stray close) is
    an imbalance. This is what catches the realistic one-line
    breakage the row parser cannot see: _BentoRowParser closes a row
    on ANY </div> that brings its depth to 0, so an ancestor's close
    absorbs a single missing tile close and the spans still land in
    the right row -- the row sums pass while the markup is
    mis-nested (confirmation-review Finding 1: the pre-fix checker
    passed 20/20 with the contact tile's closing </div> deleted, and
    with the tile + row closes both deleted). The balance count has
    no such absorption: one deleted </div> leaves depth +1 at EOF
    whatever closes it in the tree.

    Only <div> is counted: it is the only element whose closes the
    row parser relies on, and counting every element would also flag
    harmless void-element / parser-recovery differences. <div>
    strings inside <script>/<style> are data to HTMLParser (CDATA
    mode), not tags, so the JS/CSS cannot disturb the count."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.depth = 0
        self.min_depth = 0
        self.opens = 0
        self.closes = 0

    def handle_starttag(self, tag, attrs):
        if tag == "div":
            self.depth += 1
            self.opens += 1

    def handle_endtag(self, tag):
        if tag == "div":
            self.depth -= 1
            self.closes += 1
            if self.depth < self.min_depth:
                self.min_depth = self.depth


def _div_balance(html):
    """(opens, closes, problem): document-level <div> balance for
    html; problem is None when opens == closes and no stray close
    was seen, otherwise a one-line description of the imbalance."""
    parser = _DivBalanceParser()
    parser.feed(html)
    parser.close()
    if parser.min_depth < 0:
        return (parser.opens, parser.closes,
                f"{-parser.min_depth} stray </div> close(s) with no "
                f"matching <div>")
    if parser.depth != 0:
        return (parser.opens, parser.closes,
                f"{parser.depth} <div> element(s) never closed")
    return (parser.opens, parser.closes, None)


def check_grid_sums():
    name = "grid_sums"
    html = _read_html()
    problems = []
    notes = []
    parser = _BentoRowParser()
    parser.feed(html)
    parser.close()
    row_starts = parser.rows
    for label, spans in parser.unclosed:
        problems.append(f"unclosed .bento-row {label!r} at end of "
                        f"document (spans {spans}) -- its closing "
                        f"</div> is missing, so its spans were never "
                        f"summed")
    for outer_label, nested_label in parser.nested:
        problems.append(f"nested .bento-row {nested_label!r} inside row "
                        f"{outer_label!r} -- flagged, not merged")
    if row_starts:
        for label, spans in row_starts:
            total = sum(spans)
            if total != 12:
                problems.append(f"row {label!r} sums to {total} "
                                f"(spans {spans}), expected 12")
            else:
                notes.append(f"row {label!r} = 12")
    # Strict from Task 2 (Omar's instruction): a .bento with no
    # .bento-row wrapper FAILS -- no weaker-check fallback. This runs
    # independently of the row-sums branch above, so a stray unwrapped
    # .bento FAILS even when wrapped rows exist alongside it.
    wrapper_parser = _BentoWrapperParser()
    wrapper_parser.feed(html)
    wrapper_parser.finish()
    if wrapper_parser.unwrapped:
        n = wrapper_parser.unwrapped
        problems.append(f"{n} .bento element(s) without a .bento-row "
                        f"wrapper -- every bento row must be wrapped in "
                        f"<div class=\"bento-row\" data-row=\"...\">")
    elif wrapper_parser.bento_total == 0:
        # No .bento in the markup yet: weaker check, named, never silent.
        # Count span classes in HTML class attributes ONLY -- the bento
        # CSS itself defines .tile--span-N selectors, which must not be
        # counted as markup spans (they made the old whole-document
        # scan report 111 after Task 2 added the rules).
        spans = []
        for value in re.findall(r"""class=["']([^"']*)["']""", html):
            spans += [int(n) for n in re.findall(r"tile--span-(\d+)",
                                                  value)]
        total = sum(spans)
        notes.append(f"no .bento in markup yet -- weaker check used: "
                     f"total spans {total}, {total} % 12 == {total % 12}")
        if total % 12 != 0:
            problems.append(f"total spans {total} not divisible by 12")
    # Document-level <div> balance (confirmation-review Finding 1):
    # a single deleted </div> leaves every row sum at 12 (an
    # ancestor's close absorbs the deficit in _BentoRowParser), so
    # the row sums alone cannot catch it -- the balance count can.
    opens, closes, balance = _div_balance(html)
    if balance is not None:
        problems.append(f"<div> imbalance: {balance} ({opens} <div> "
                        f"opens, {closes} </div> closes) -- a deleted "
                        f"or missing </div> leaves the document "
                        f"mis-nested even when every row still sums "
                        f"to 12")
    else:
        notes.append(f"<div> balance: {opens} opens / {closes} closes")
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


def _tablet_span_widths(block):
    """Tablet (<=900px) span widths as the CSS remaps them: parse the
    @media (max-width: 900px) block inside the bento CSS and apply
    its grid-column rules per span class. A `1 / -1` rule means the
    tile goes full-width (6 tracks); a `span N` rule keeps N tracks;
    a span class with no rule in the block keeps its desktop width.
    Returns {desktop_span: tablet_width}, or None when the block is
    missing (tablet remap undefined)."""
    tablet = _media_inner(block, 900)
    if tablet is None:
        return None
    widths = {}
    for selector, declarations in re.findall(r"([^{}]+)\{([^{}]*)\}",
                                             tablet):
        spans = [int(n) for n in re.findall(r"tile--span-(\d+)",
                                            selector)]
        if not spans:
            continue
        match = re.search(r"grid-column\s*:\s*([^;]+)", declarations)
        if match is None:
            continue
        value = match.group(1).strip()
        if re.fullmatch(r"1\s*/\s*-1", value):
            width = 6
        else:
            span_match = re.fullmatch(r"span\s+(\d+)", value)
            if span_match is None:
                continue
            width = int(span_match.group(1))
        for span in spans:
            widths[span] = width
    return widths


def check_tablet_sums():
    """Final-review I-1: at tablet widths (701-900px) the grid has 6
    columns, so every visual line of every .bento-row must sum to
    exactly 6 after the SAME span remap the <=900px CSS applies
    (spans remapped to full width render as 6 tracks, the rest keep
    their desktop span). Lines are simulated by wrapping: a tile
    that does not fit the remaining tracks of the current line
    starts a new line, and a line that closes short of 6 leaves a
    ragged empty column -- FAIL. Span-3 tiles pair 3+3=6; span-6
    stays 6. Desktop 12-col sums are untouched (check_grid_sums)."""
    name = "tablet_sums"
    html = _read_html()
    block = _bento_block(html)
    if not block:
        return (name, False,
                "bento markers missing (need /* bento:start */ and "
                "/* bento:end */ in the CSS)")
    widths = _tablet_span_widths(block)
    if widths is None:
        return (name, False,
                "no @media (max-width: 900px) block in bento CSS -- "
                "tablet remap undefined")
    parser = _BentoRowParser()
    parser.feed(html)
    parser.close()
    problems = []
    notes = []
    for label, spans in parser.rows:
        remapped = [widths.get(span, span) for span in spans]
        oversize = [w for w in remapped if w > 6]
        if oversize:
            problems.append(f"row {label!r} remaps to width(s) "
                            f"{oversize} wider than the 6-column "
                            f"tablet grid (desktop spans {spans})")
            continue
        lines = []
        line = 0
        for width in remapped:
            if line + width > 6:
                lines.append(line)
                line = width
            else:
                line += width
        lines.append(line)
        bad = [total for total in lines if total != 6]
        if bad:
            problems.append(f"row {label!r} tablet lines {lines} "
                            f"(desktop spans {spans} remapped to "
                            f"{remapped}) -- every tablet line must "
                            f"sum to 6, no ragged empty column")
        else:
            notes.append(f"row {label!r} tablet lines {lines}")
    for label, spans in parser.unclosed:
        problems.append(f"unclosed .bento-row {label!r} at end of "
                        f"document (spans {spans}) -- its tablet "
                        f"lines were never simulated")
    # Same document-level <div> balance as check_grid_sums
    # (confirmation-review Finding 1): a single deleted </div>
    # leaves every tablet line at 6 too, so the line simulation
    # alone cannot catch it.
    opens, closes, balance = _div_balance(html)
    if balance is not None:
        problems.append(f"<div> imbalance: {balance} ({opens} <div> "
                        f"opens, {closes} </div> closes) -- a deleted "
                        f"or missing </div> leaves the document "
                        f"mis-nested even when every tablet line "
                        f"still sums to 6")
    else:
        notes.append(f"<div> balance: {opens} opens / {closes} closes")
    if problems:
        return (name, False, "; ".join(notes + problems))
    return (name, True, "; ".join(notes))


def check_grid_rules():
    """Task 2: the bento grid rules exist inside the bento block --
    .bento (12-col desktop / 6-col tablet / 1-col mobile), the seven
    pinned span classes (3 added by Task 8 for the process steps),
    the large-hero-tile --tile-pad: 32px override (.tile--hero), and
    .stats-strip (5-col desktop / 2-col tablet-mobile). Physical
    properties inside the block are covered separately by
    check_physical_props."""
    name = "grid_rules"
    html = _read_html()
    block = _bento_block(html)
    if not block:
        return (name, False,
                "bento markers missing (need /* bento:start */ and "
                "/* bento:end */ in the CSS)")
    problems = []
    if ".bento" not in block or "display: grid" not in block:
        problems.append(".bento display: grid rule missing")
    if "grid-template-columns: repeat(12, minmax(0, 1fr))" not in block:
        problems.append(".bento is not repeat(12, minmax(0, 1fr)) "
                        "on desktop")
    if ".bento-row" not in block or "display: contents" not in block:
        problems.append(".bento-row display: contents rule missing "
                        "(rows must not break the outer grid)")
    # .tile base rule, rule-scoped: the border must carry an explicit
    # style (var(--p-border-1) solid ...) -- `border: <colour>` alone
    # sets border-style: none and renders borderless (review I-1).
    tile_match = re.search(r"\.tile\s*\{([^}]*)\}", block)
    if tile_match is None:
        problems.append(".tile base rule missing")
    elif ("border: var(--p-border-1) solid var(--tile-border)"
            not in tile_match.group(1)):
        problems.append(".tile border must be "
                        "'border: var(--p-border-1) solid "
                        "var(--tile-border)' -- a bare colour sets "
                        "border-style: none and renders borderless")
    for span in (3, 4, 5, 6, 7, 8, 12):
        if f".tile--span-{span}" not in block:
            problems.append(f".tile--span-{span} rule missing")
        elif f"grid-column: span {span}" not in block:
            problems.append(f".tile--span-{span} is not "
                            f"grid-column: span {span}")
    if ".tile--cta" not in block:
        problems.append(".tile--cta rule missing")
    else:
        if "var(--cta-tile-bg)" not in block:
            problems.append(".tile--cta does not use --cta-tile-bg")
        if "var(--cta-tile-ink)" not in block:
            problems.append(".tile--cta does not use --cta-tile-ink")
    if ".tile--hero" not in block or "--tile-pad: 32px" not in block:
        problems.append("large-hero-tile override missing "
                        "(.tile--hero { --tile-pad: 32px; })")
    if ".stats-strip" not in block:
        problems.append(".stats-strip rule missing")
    elif "grid-template-columns: repeat(5, minmax(0, 1fr))" not in block:
        problems.append(".stats-strip is not repeat(5, minmax(0, 1fr)) "
                        "on desktop")
    tablet = _media_inner(block, 900)
    if tablet is None:
        problems.append("no @media (max-width: 900px) block in bento CSS")
    else:
        if (".bento" not in tablet
                or "repeat(6, minmax(0, 1fr))" not in tablet):
            problems.append(".bento is not repeat(6, minmax(0, 1fr)) "
                            "at <= 900px")
        if (".stats-strip" not in tablet
                or "repeat(2, minmax(0, 1fr))" not in tablet):
            problems.append(".stats-strip is not repeat(2, minmax(0, 1fr)) "
                            "at <= 900px")
    mobile = _media_inner(block, 700)
    if mobile is None:
        problems.append("no @media (max-width: 700px) block in bento CSS")
    elif (".bento" not in mobile
            or "grid-template-columns: minmax(0, 1fr)" not in mobile):
        problems.append(".bento is not a single column at <= 700px")
    if problems:
        return (name, False, "; ".join(problems))
    return (name, True,
            ".bento 12/6/1 cols; spans 3/4/5/6/7/8/12; .bento-row contents; "
            ".tile border var(--p-border-1) solid var(--tile-border); "
            ".tile--cta token colours; .tile--hero --tile-pad 32px; "
            ".stats-strip 5 cols / 2 cols tablet-mobile")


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


def check_bento_tokens():
    """Task 1: the 7 bento component tokens exist with the brief's
    verbatim base values, and the under-700px overrides (--tile-gap:
    12px, --tile-pad: 16px) sit inside a max-width: 700px @media
    block on :root."""
    name = "bento_tokens"
    html = _read_html()
    missing = [tok for tok in BENTO_TOKENS if tok not in html]
    if missing:
        return (name, False, "missing token(s): " + ", ".join(missing))
    problems = []
    for tok, value in BENTO_TOKEN_VALUES.items():
        if f"{tok}: {value}" not in html:
            problems.append(f"{tok} is not {value}")
    style = "".join(re.findall(r"<style[^>]*>(.*?)</style>", html, re.S))
    responsive = False
    for match in re.finditer(r"@media\s*\([^)]*max-width:\s*700px[^)]*\)",
                             style):
        open_brace = style.find("{", match.start())
        if open_brace == -1:
            continue
        depth = 1
        i = open_brace + 1
        while i < len(style) and depth:
            if style[i] == "{":
                depth += 1
            elif style[i] == "}":
                depth -= 1
            i += 1
        block = style[open_brace + 1:i - 1]
        if (":root" in block and "--tile-gap: 12px" in block
                and "--tile-pad: 16px" in block):
            responsive = True
    if not responsive:
        problems.append("no max-width: 700px :root override with "
                        "--tile-gap: 12px / --tile-pad: 16px")
    if problems:
        return (name, False, "; ".join(problems))
    return (name, True,
            "all 7 bento tokens present with brief values; "
            "700px overrides 12px gap / 16px pad present")


def check_bento_classes_present():
    name = "bento_classes_present"
    html = _read_html()
    tokens = set()
    for value in re.findall(r"""class=["']([^"']*)["']""", html):
        tokens.update(value.split())
    missing = [cls for cls in EXPECTED_BENTO_CLASSES if cls not in tokens]
    if missing:
        return (name, False, "missing: " + ", ".join(missing))
    return (name, True, "all present: " + ", ".join(EXPECTED_BENTO_CLASSES))


def check_case_bento():
    """Task 5: the case study is bento -- case panel span 12, two
    diagram tiles span 6 each (n8n + Power BI), pipeline span 12,
    reels span 12, each wrapped in its own .bento-row.

    Span counts are token-aware, not exact class-attribute strings:
    the tiles keep their semantic classes (panel / vcard / pipe)
    because the existing descendant CSS (.panel h3, .vcard-head,
    .pipe .flow, ...) depends on them -- an exact
    'class="tile tile--span-12"' match would force dropping those
    classes and lose the card/diagram styling. The row sums
    themselves are verified independently by check_grid_sums.
    The .case-visual wrapper must be gone: the vcards are direct
    grid items of the case-visual bento row, not children of a
    nested display:grid div. Case numbers stay verbatim (covered
    in full by check_baseline_snapshot; the brief's "60 عقدة" +
    "27" spot checks are asserted here too)."""
    name = "case_bento"
    html = _read_html()
    class_attrs = re.findall(r"""class=["']([^"']*)["']""", html)
    token_sets = [set(value.split()) for value in class_attrs]

    def count_tiles(*required):
        return sum(1 for tokens in token_sets
                   if all(tok in tokens for tok in required))
    problems = []
    if "60 عقدة" not in html:
        problems.append('"60 عقدة" (case numbers) not found')
    if "27" not in html:
        problems.append('"27" (case numbers) not found')
    panel = count_tiles("panel", "tile", "tile--span-12")
    if panel < 1:
        problems.append("case panel tile (.panel.tile.tile--span-12) "
                        "not found")
    vcards = count_tiles("vcard", "tile", "tile--span-6")
    if vcards < 2:
        problems.append(f"{vcards} vcard tile(s) (.vcard.tile."
                        f"tile--span-6), expected >= 2 (n8n + Power BI)")
    pipes = count_tiles("pipe", "tile", "tile--span-12")
    if pipes < 2:
        problems.append(f"{pipes} pipe tile(s) (.pipe.tile."
                        f"tile--span-12), expected >= 2 (pipeline + "
                        f"reels)")
    if 'class="case-visual"' in html:
        problems.append(".case-visual wrapper still present -- the "
                        "vcards must be direct grid items of the "
                        "case-visual bento row")
    for row in ("case-panel", "case-visual", "case-pipeline",
                "case-reels"):
        if f'class="bento-row" data-row="{row}"' not in html:
            problems.append(f'bento row wrapper data-row="{row}" not found')
    if problems:
        return (name, False, "; ".join(problems))
    return (name, True,
            "case panel span-12, 2 vcard span-6 tiles, 2 pipe span-12 "
            "tiles; bento rows case-panel/case-visual/case-pipeline/"
            "case-reels wrapped; .case-visual wrapper removed; case "
            "numbers intact")


def check_systems_bento():
    """Task 6: the systems are bento -- S.01 span 8 + S.02 span 4,
    S.03 + S.04 + S.05 span 4 each, S.06 span 12 as the full-width
    closing tile, each row wrapped in its own .bento-row
    (systems-a / systems-b / systems-c).

    The brief's Step 1 test ("S.06" in html + a span-12 tile exists)
    would already pass after Task 5 (the case panel is a span-12
    tile), so it cannot prove this task did anything. This check
    instead pins S.06 inside a tile--span-12 tile and verifies the
    systems row sums exactly (8+4, 4+4+4, 12) via the row parser.

    Span counts are token-aware, not exact class-attribute strings:
    the tiles keep their semantic class (.sys) because the existing
    descendant CSS (.sys h3, .sys p, .sys .sys-num, ...) depends on
    it. The row sums themselves are verified independently by
    check_grid_sums. All six descriptions and tag lines are kept
    verbatim (covered in full by check_baseline_snapshot); the
    S.01--S.06 kickers already exist in the page and are reused
    as-is -- no new kicker text is invented here."""
    name = "systems_bento"
    html = _read_html()
    problems = []
    parser = _BentoRowParser()
    parser.feed(html)
    rows = dict(parser.rows)
    expected_rows = {"systems-a": [8, 4], "systems-b": [4, 4, 4],
                     "systems-c": [12]}
    for label, expected in expected_rows.items():
        if label not in rows:
            problems.append(f'bento row wrapper data-row="{label}" '
                            f"not found")
        elif rows[label] != expected:
            problems.append(f"row {label!r} spans {rows[label]}, "
                            f"expected {expected}")
    expected_spans = {"S.01": 8, "S.02": 4, "S.03": 4,
                      "S.04": 4, "S.05": 4, "S.06": 12}
    for match in re.finditer(
            r'<article([^>]*)>(.*?)</article>', html, re.S):
        body = match.group(2)
        num_match = re.search(r"S\.0\d", body)
        if not num_match:
            continue
        num = num_match.group(0)
        if num not in expected_spans:
            continue
        # Parse the class attribute exactly: the opening tag may carry
        # several attributes, so match class="..." rather than splitting
        # the whole tag.
        class_match = re.search(r"""class=["']([^"']*)["']""",
                                match.group(0))
        tokens = set(class_match.group(1).split()) if class_match else set()
        if "tile" not in tokens:
            problems.append(f"{num} article is not a .tile")
        elif f"tile--span-{expected_spans[num]}" not in tokens:
            problems.append(f"{num} article is not "
                            f"tile--span-{expected_spans[num]}")
    for num in expected_spans:
        if num not in html:
            problems.append(f"{num} kicker not found")
    if problems:
        return (name, False, "; ".join(problems))
    return (name, True,
            "S.01 span-8 + S.02 span-4, S.03/S.04/S.05 span-4 each, "
            "S.06 span-12 full-width closing tile; bento rows "
            "systems-a/systems-b/systems-c wrapped")


def check_projects_bento():
    """Task 7: the projects are bento -- Breast Cancer 98% span 7 +
    Hindawi 3,444 span 5 as .proj-featured tiles in row
    'projects-featured', then the remaining 10 projects as .proj-row
    rows in a .proj-list inside the same .proj-frame as the featured
    tiles (sec-lead inside the frame; the first row's top border is
    the divider between the featured tiles and the list). Both
    GitHub links (Dubizzle, Amazon) exist exactly once; the metrics
    list is verbatim (also covered by check_metrics -- the brief's
    Step 1 asserts it here too).

    Matching is token-aware, not exact class-attribute strings: the
    featured tiles keep their semantic class (.proj) because the
    existing descendant CSS (.proj .metric, .proj h3, .proj p, ...)
    depends on it. The rows themselves carry only .proj-row, so an
    exact 'class="proj-row"' count would also be 10.

    The 10 descriptions are kept verbatim as a compact second line
    in each row: dropping them would fail the frozen baseline
    snapshot, and the brief's Step 4 expects the full checker to
    PASS -- so each row keeps every baseline text and the index line
    carries the metric + title + English name + tags + link."""
    name = "projects_bento"
    html = _read_html()
    problems = []
    section_start = html.index('id="projects"')
    section = html[section_start:html.index('id="testimonials"',
                                            section_start)]
    class_attrs = re.findall(r"""class=["']([^"']*)["']""", section)
    token_sets = [set(value.split()) for value in class_attrs]
    rows = sum(1 for tokens in token_sets if "proj-row" in tokens)
    if rows != 10:
        problems.append(f"{rows} .proj-row rows in #projects, "
                        f"expected 10")
    for url in ("https://github.com/Omar-b381/dubizzle-scraper",
                "https://github.com/Omar-b381/Extract_data_from_amazon"):
        if html.count(url) != 1:
            problems.append(f"{url} occurs {html.count(url)} times, "
                            f"expected exactly once")
    metrics = re.findall(r'class="metric">([^<]+)<', html)
    if metrics != EXPECTED_METRICS:
        problems.append(f"metrics list {metrics}, expected "
                        f"{EXPECTED_METRICS}")
    # Featured tiles: exactly 2 articles, span 7 = Breast Cancer 98%,
    # span 5 = Hindawi 3,444 (full descriptions + tags kept).
    featured = {}
    featured_tiles_ok = True
    for match in re.finditer(r'<article([^>]*)>(.*?)</article>',
                             section, re.S):
        class_match = re.search(r"""class=["']([^"']*)["']""",
                                match.group(0))
        tokens = set(class_match.group(1).split()) \
            if class_match else set()
        if "proj-featured" not in tokens:
            continue
        if "tile" not in tokens or "proj" not in tokens:
            featured_tiles_ok = False
        span_match = [t for t in tokens
                      if t.startswith("tile--span-")]
        span = int(span_match[0].split("-")[-1]) if span_match else None
        featured[span] = match.group(2)
    if not featured_tiles_ok:
        problems.append("featured tiles must keep .proj and carry .tile")
    if set(featured) != {7, 5}:
        problems.append("featured tiles spans "
                        f"{sorted(featured)}, expected [5, 7]")
    else:
        if "98%" not in featured[7] \
                or "تصنيف سرطان الثدي" not in featured[7]:
            problems.append("span-7 featured tile is not Breast Cancer "
                            "98%")
        if "3,444" not in featured[5] \
                or "تحليل مكتبة هنداوي" not in featured[5]:
            problems.append("span-5 featured tile is not Hindawi 3,444")
    parser = _BentoRowParser()
    parser.feed(html)
    row_map = dict(parser.rows)
    if row_map.get("projects-featured") != [7, 5]:
        problems.append("row 'projects-featured' spans "
                        f"{row_map.get('projects-featured')}, "
                        f"expected [7, 5]")
    # Shared frame: sec-lead inside .proj-frame, before the featured
    # row; the list after the featured row; all 12 descriptions
    # present in the section (2 featured + 10 rows).
    frame_idx = section.find('class="proj-frame"')
    lead_idx = section.find("اتناشر مشروعًا")
    list_idx = section.find('class="proj-list"')
    feat_idx = section.find('data-row="projects-featured"')
    if frame_idx < 0:
        problems.append(".proj-frame wrapper missing")
    elif not (frame_idx < lead_idx < feat_idx < list_idx):
        problems.append("sec-lead / featured row / .proj-list are not "
                        "in order inside .proj-frame")
    # <p> counts only bare <p> tags (the sec-lead is <p class=...>):
    # 12 descriptions, 2 featured + 10 rows.
    if section.count("<p>") != 12:
        problems.append(f"{section.count('<p>')} bare <p> elements in "
                        f"#projects, expected 12 (2 featured + "
                        f"10 rows)")
    # Frame / list CSS lives between the bento markers.
    block = _bento_block(html)
    if block is None:
        problems.append("bento markers missing")
    else:
        for snippet in (".proj-frame { background: var(--tile-bg)",
                        ".proj-row {", "border-block-start:",
                        ".proj-row:hover", ".proj-row::after",
                        "flex: 0 0 5ch"):
            if snippet not in block:
                problems.append(f"bento CSS missing {snippet!r}")
    # .proj.tile reconciliation (Tasks 4/6 pattern): after the
    # .proj:nth-child rules, restores tile padding/border/radius and
    # undoes the 4n+1 pill metric on the first featured tile.
    recon = re.search(r"\.proj\.tile\s*\{([^}]*)\}", html)
    if recon is None:
        problems.append(".proj.tile reconciliation rule missing")
    else:
        for token in ("var(--tile-pad)", "var(--tile-border)",
                      "var(--tile-radius)"):
            if token not in recon.group(1):
                problems.append(f".proj.tile missing {token}")
    if ".proj.tile .metric" not in html:
        problems.append(".proj.tile .metric pill reset missing")
    if problems:
        return (name, False, "; ".join(problems))
    return (name, True,
            "Breast Cancer 98% span-7 + Hindawi 3,444 span-5 featured "
            "tiles; 10 .proj-row rows in .proj-list inside .proj-frame "
            "(sec-lead inside); both GitHub links once; metrics "
            "verbatim; 12 descriptions kept")


def check_task8_sections():
    """Task 8: testimonials 3 tiles span 4, skills 5 rows in one shared
    frame, education 3 tiles span 4, process 4 step tiles span 3 +
    platforms tile span 12, each wrapped in its own .bento-row.

    The brief's Step 1 test (html.count('class="skill-row"') == 5)
    would already pass before this task: the original markup already
    used .skill-row divs. It cannot prove the conversion, so this
    check pins the bento structure instead -- token-aware tile counts,
    the row sums, the shared skills frame, and the reconciliation
    rules -- while keeping the brief's verbatim assertions (the
    testimonial quote, "Power BI", "n8n"). Span counts are
    token-aware, not exact class-attribute strings: the tiles keep
    their semantic classes (.testi / .edu / .step-card / .platforms)
    because the existing descendant CSS (.testi blockquote, .edu h3,
    .step-card .n, .platforms .lead, ...) depends on them -- an
    exact 'class="tile tile--span-4"' match would force dropping
    those classes and lose the card styling. The row sums themselves
    are verified independently by check_grid_sums. No new kicker
    text is invented: the tiles keep their existing headings (names
    / h3s / step numbers)."""
    name = "task8_sections"
    html = _read_html()
    problems = []
    # Brief verbatim assertions (existing texts, kept as-is).
    if "والله محترم ومميز" not in html:
        problems.append("testimonial quote 'والله محترم ومميز' not found")
    if "Power BI" not in html or "n8n" not in html:
        problems.append('"Power BI" and/or "n8n" not found')
    class_attrs = re.findall(r"""class=["']([^"']*)["']""", html)
    token_sets = [set(value.split()) for value in class_attrs]

    def count_tiles(*required):
        return sum(1 for tokens in token_sets
                   if all(tok in tokens for tok in required))
    if count_tiles("testi", "tile", "tile--span-4") != 3:
        problems.append("expected 3 testimonial tiles "
                        "(.testi.tile.tile--span-4)")
    if count_tiles("edu", "tile", "tile--span-4") != 3:
        problems.append("expected 3 education tiles "
                        "(.edu.tile.tile--span-4)")
    if count_tiles("step-card", "tile", "tile--span-3") != 4:
        problems.append("expected 4 process step tiles "
                        "(.step-card.tile.tile--span-3)")
    if count_tiles("platforms", "tile", "tile--span-12") != 1:
        problems.append("expected 1 platforms tile "
                        "(.platforms.tile.tile--span-12)")
    if sum(1 for tokens in token_sets if "skill-row" in tokens) != 5:
        problems.append("expected 5 .skill-row rows")
    parser = _BentoRowParser()
    parser.feed(html)
    row_map = dict(parser.rows)
    for label, expected in (("testimonials", [4, 4, 4]),
                            ("education", [4, 4, 4]),
                            ("process-steps", [3, 3, 3, 3]),
                            ("process-platforms", [12])):
        if row_map.get(label) != expected:
            problems.append(f"row {label!r} spans "
                            f"{row_map.get(label)}, expected {expected}")
    # The old grid wrappers are gone (replaced by .bento rows).
    for wrapper in ('class="testi-grid"', 'class="edu-grid"',
                    'class="steps"'):
        if wrapper in html:
            problems.append(f"old wrapper {wrapper} still present")
    # Testimonials: no CTA, no contact bar -- no links in the section.
    testi_start = html.index('id="testimonials"')
    testi = html[testi_start:html.index('id="skills"', testi_start)]
    if "<a " in testi:
        problems.append("testimonials section contains a link "
                        "(no CTA / contact bar allowed)")
    for tname in ("عبد الملك", "عماد", "هشام"):
        if tname not in testi:
            problems.append(f"testimonial name {tname} missing")
    # Skills: all 5 groups and every chip kept (29 chips), inside one
    # shared frame.
    skills_start = html.index('id="skills"')
    skills = html[skills_start:html.index('id="education"', skills_start)]
    for group in ("البرمجة وتحليل البيانات", "التعلم الآلي",
                  "ذكاء الأعمال: Power BI", "قواعد البيانات",
                  "الأتمتة والتكامل"):
        if group not in skills:
            problems.append(f"skill group {group!r} missing")
    chips = re.findall(r'class="chip(?:\s[^"]*)?"', skills)
    if len(chips) != 29:
        problems.append(f"{len(chips)} skill chips, expected 29")
    block = _bento_block(html)
    for snippet in (".skill-rows { background: var(--tile-bg)",
                    ".skill-rows .skill-row:first-child",
                    ".skill-rows .skill-row:last-child"):
        if snippet not in block:
            problems.append(f"bento CSS missing {snippet!r}")
    # .tile--span-3 exists and goes full-width under 700px.
    if "grid-column: span 3" not in block:
        problems.append(".tile--span-3 rule missing from bento CSS")
    mobile = _media_inner(block, 700)
    if mobile is None or ".tile--span-3" not in mobile:
        problems.append(".tile--span-3 has no full-width rule under "
                        "700px")
    # Process: all 6 freelance platforms, same links.
    proc_start = html.index('id="process"')
    proc = html[proc_start:html.index('id="contact"', proc_start)]
    for platform in ("Upwork", "Guru", "PeoplePerHour", "Contra",
                     "Ureed", "مستقل"):
        if platform not in proc:
            problems.append(f"platform {platform!r} missing from "
                            f"#process")
    for url in ("https://www.guru.com/freelancers/omar-badr-1",
                "https://contra.com/omar_badr_lgu9y63o",
                "https://app.ureed.com/profile/247256"):
        if html.count(url) != 1:
            problems.append(f"{url} occurs {html.count(url)} times, "
                            f"expected exactly once")
    # Reconciliation rules (Tasks 4/6/7 pattern): scoped .X.tile,
    # specificity 0,2,0, tokens only, placed after the rules they
    # must beat.
    style_match = re.search(r"<style>(.*?)</style>", html, re.S)
    style = style_match.group(1) if style_match else ""
    recon = {
        ".testi.tile": (".testi {", ("var(--tile-pad)",
                                     "var(--tile-border)",
                                     "var(--tile-radius)")),
        ".edu.tile": (".edu:nth-child(2)", ("var(--tile-pad)",
                                            "var(--tile-border)")),
        ".step-card.tile": (".step-card:nth-child(even)",
                            ("var(--tile-pad)", "var(--tile-border)")),
        ".platforms.tile": (".platforms {", ()),
    }
    for selector, (after, tokens) in recon.items():
        match = re.search(re.escape(selector) + r"\s*\{([^}]*)\}", style)
        if match is None:
            problems.append(f"{selector} reconciliation rule missing")
            continue
        for token in tokens:
            if token not in match.group(1):
                problems.append(f"{selector} missing {token}")
        anchor = style.find(after)
        if anchor == -1 or match.start() < anchor:
            problems.append(f"{selector} must come after {after!r} to "
                            f"win at equal specificity")
    plat_match = re.search(r"\.platforms\.tile\s*\{([^}]*)\}", style)
    if plat_match is not None and "margin-block-start: 0" \
            not in plat_match.group(1):
        problems.append(".platforms.tile does not neutralise the "
                        "platforms top margin (margin-block-start: 0)")
    if problems:
        return (name, False, "; ".join(problems))
    return (name, True,
            "3 testimonial span-4 tiles (quotes verbatim, no links), "
            "5 .skill-row rows (5 groups, 29 chips) in one shared "
            "frame, 3 education span-4 tiles, 4 step span-3 tiles + "
            "platforms span-12 tile (6 platforms, 3 links once each); "
            "rows testimonials/education/process-steps/"
            "process-platforms sum to 12; reconciliation rules in "
            "place")


def check_cta_and_js_selectors():
    """Task 9: #contact is one full-width CTA tile, the footer text
    is unchanged, and the <script> still references the classes/ids
    the count-up, copy-email and theme toggle depend on.

    The brief's Step 1 assertions alone would PASS on the pre-Task-9
    file: 'id="contact"', the mailto, 'id="themeBtn"', 'id="copyMail"',
    "querySelector('.hero-stats')" and "querySelectorAll('.count')"
    are all already present -- no class renamed in Tasks 3-8 is
    referenced by the script, so no JS selector needed renaming in
    this task (the manual/headless browser check is the real gate
    for the three behaviours; recorded honestly). The structural pins
    below are what make this check FAIL before the conversion: the
    contact section must hold a .bento-row[data-row="contact"]
    summing to 12 whose tile carries .cta-panel + .tile +
    .tile--span-12 + .tile--cta, keeping the question, paragraph,
    mailto button, copy-email button and the three links.

    No .cta-panel.tile reconciliation rule is needed: .tile--cta
    (background var(--cta-tile-bg), invariant green-800) and
    .cta-panel (background var(--s-cta-bg)) agree in the light
    theme, and in dark theme .cta-panel's later position at equal
    specificity wins by source order, so .cta-panel's dark value
    (green-900) renders -- the backgrounds are NOT identical in
    dark theme, and no token-equality claim is made here (corrected
    in the final-review fix wave; Task 9's report had claimed
    identity in both themes)."""
    name = "cta_and_js_selectors"
    html = _read_html()
    problems = []
    # Brief Step 1, verbatim.
    if 'id="contact"' not in html or 'mailto:omar.work381@gmail.com' \
            not in html:
        problems.append('id="contact" and/or '
                        'mailto:omar.work381@gmail.com not found')
    if 'id="themeBtn"' not in html or 'id="copyMail"' not in html:
        problems.append('id="themeBtn" and/or id="copyMail" not found')
    if "querySelector('.hero-stats')" not in html:
        problems.append("count-up observer querySelector('.hero-stats') "
                        "not found -- the stats strip must keep "
                        ".hero-stats")
    if "querySelectorAll('.count')" not in html:
        problems.append("querySelectorAll('.count') not found")
    # Structural pins: contact as one full-width CTA tile. The slices
    # below are guarded: if id="contact" / <footer> / the closing
    # tags were missing, the problems above already record it and
    # index() must not crash the whole run with a ValueError (a
    # truncated file must report its FAILs, not die mid-run --
    # confirmation-review Finding 1 truncation case).
    parser = _BentoRowParser()
    parser.feed(html)
    row_map = dict(parser.rows)
    if row_map.get("contact") != [12]:
        problems.append(f"row 'contact' spans {row_map.get('contact')}, "
                        f"expected [12] (one full-width tile)")
    if 'id="contact"' in html:
        contact_start = html.index('id="contact"')
        section_end = html.find("</section>", contact_start)
        if section_end == -1:
            # Unclosed section (truncation): record it once and skip
            # the inner pins -- they would all spuriously fail against
            # the empty slice, and grid_sums / tablet_sums already
            # FAIL on the imbalance / unclosed row.
            problems.append('#contact section has no closing '
                            '</section> -- the document may be '
                            'truncated')
        else:
            contact = html[contact_start:section_end]
            class_attrs = re.findall(r"""class=["']([^"']*)["']""",
                                     contact)
            token_sets = [set(value.split()) for value in class_attrs]
            cta_tile = sum(1 for tokens in token_sets
                           if {"cta-panel", "tile", "tile--span-12",
                               "tile--cta"} <= tokens)
            if cta_tile != 1:
                problems.append(f"{cta_tile} contact CTA tile(s) "
                                f"(.cta-panel.tile.tile--span-12."
                                f"tile--cta), expected exactly 1")
            for url in ("mailto:omar.work381@gmail.com",
                        "https://www.linkedin.com/in/omarbadrdata",
                        "https://github.com/Omar-b381",
                        "https://omarbuilds.tech"):
                if url not in contact:
                    problems.append(f"{url} missing from #contact")
            if 'id="copyMail"' not in contact:
                problems.append('copy-email button id="copyMail" not '
                                'in #contact')
    # Footer text unchanged (also covered in full by the frozen
    # baseline snapshot; pinned here because the brief names it).
    if "<footer>" in html:
        foot_start = html.index("<footer>")
        foot_end = html.find("</footer>", foot_start)
        if foot_end == -1:
            problems.append("<footer> has no closing </footer> -- the "
                            "document may be truncated")
        else:
            footer = html[foot_start:foot_end]
            for text in ("© ٢٠٢٦ عمر أحمد أحمد بدر · أتمتة ذكاء "
                         "اصطناعي وتحليل بيانات",
                         "المحلة الكبرى · القاهرة، مصر، وعن بُعد"):
                if text not in footer:
                    problems.append(f"footer text changed/missing: "
                                    f"{text!r}")
    if problems:
        return (name, False, "; ".join(problems))
    return (name, True,
            "contact is one full-width CTA tile (.cta-panel.tile."
            "tile--span-12.tile--cta, row 'contact' = 12) with "
            "mailto + copy-email + 3 links; footer text unchanged; "
            "themeBtn/copyMail ids and .hero-stats/.count JS selectors "
            "present")


def _size_components(value):
    """Numeric (number, unit) components of a CSS size value: the
    three components of clamp(min, preferred, max), or the single
    component of a plain size. None when the value is not parseable
    as sizes (e.g. a var() reference or a calc())."""
    match = re.fullmatch(r"clamp\(([^)]*)\)", value.strip())
    parts = match.group(1).split(",") if match else [value.strip()]
    components = []
    for part in parts:
        size = re.fullmatch(r"([0-9]*\.?[0-9]+)(rem|em|px|vw|vh|%)",
                            part.strip())
        if size is None:
            return None
        components.append((float(size.group(1)), size.group(2)))
    return components


def check_hero_cta_css():
    """Confirmation-review Finding 2: the post-Task-10 CTA fix (hero
    CTA tile flex-centred on desktop; smaller wordmark under 700px
    so the mobile CTA button sits inside the first 844px viewport)
    had no checker assertion -- a later hero CSS touch could
    un-centre the tile or push the button below the fold while the
    gate stayed green. This pins the two load-bearing rules:

    * `.hero .tile--cta` (hero-scoped, so the full-width contact
      panel is untouched) has `display: flex` and
      `justify-content: center`;
    * the FIRST @media (max-width: 700px) block in the bento CSS
      (the checker reads the first such block -- a second 700px
      block would be invisible to it, and the mobile CTA rules live
      in the existing block for exactly this reason) sets
      `.hero .wordmark` to a `var(--p-fs-*)` token whose clamp() is
      below the desktop wordmark token's clamp() at every
      component, so the mobile wordmark is smaller than the desktop
      one at every viewport width.
    """
    name = "hero_cta_css"
    html = _read_html()
    block = _bento_block(html)
    if not block:
        return (name, False,
                "bento markers missing (need /* bento:start */ and "
                "/* bento:end */ in the CSS)")
    problems = []
    mobile_token = mobile_val = desktop_token = desktop_val = None
    # Desktop flex centring: search every .hero .tile--cta rule (the
    # base rule carries it; the <=700px block re-opens the selector
    # for padding only, so the first match is not the only one).
    cta_bodies = re.findall(r"\.hero\s+\.tile--cta\s*\{([^}]*)\}", block)
    if not cta_bodies:
        problems.append(".hero .tile--cta rule missing from bento CSS")
    elif not any(re.search(r"display\s*:\s*flex", body)
                 and re.search(r"justify-content\s*:\s*center", body)
                 for body in cta_bodies):
        problems.append(".hero .tile--cta has no rule with "
                        "display: flex + justify-content: center "
                        "(desktop hero CTA content is not centred)")
    # Mobile wordmark: first <=700px block in the bento CSS.
    mobile = _media_inner(block, 700)
    if mobile is None:
        problems.append("no @media (max-width: 700px) block in bento CSS")
    else:
        wordmark = re.search(r"\.hero\s+\.wordmark\s*\{([^}]*)\}", mobile)
        if wordmark is None:
            problems.append(".hero .wordmark rule missing from the "
                            "<=700px block in bento CSS")
        else:
            size = re.search(r"font-size\s*:\s*var\((--p-fs-[a-z-]+)\)",
                             wordmark.group(1))
            if size is None:
                problems.append(".hero .wordmark in the <=700px block "
                                "does not set a var(--p-fs-*) token "
                                "font-size")
            else:
                mobile_token = size.group(1)
                # Desktop wordmark token: the bare .wordmark rule
                # (outside any @media block) in the full stylesheet.
                style = "".join(
                    re.findall(r"<style[^>]*>(.*?)</style>", html, re.S))
                for selector, body in re.findall(
                        r"([^{}]+)\{([^{}]*)\}", style):
                    if selector.strip() != ".wordmark":
                        continue
                    desktop = re.search(
                        r"font-size\s*:\s*var\((--p-fs-[a-z-]+)\)", body)
                    if desktop is not None:
                        desktop_token = desktop.group(1)
                        break
                if desktop_token is None:
                    problems.append("desktop .wordmark rule with a "
                                    "var(--p-fs-*) token font-size not "
                                    "found")
                else:
                    # Token values from :root (first definition wins;
                    # the <=700px :root override redefines only
                    # --tile-gap / --tile-pad).
                    tokens = {}
                    for tok, value in re.findall(
                            r"(--p-fs-[a-z-]+)\s*:\s*([^;]+);", style):
                        tokens.setdefault(tok, value.strip())
                    mobile_val = tokens.get(mobile_token)
                    desktop_val = tokens.get(desktop_token)
                    if mobile_val is None or desktop_val is None:
                        problems.append(
                            f"token value(s) not found in :root: "
                            f"{mobile_token}={mobile_val!r}, "
                            f"{desktop_token}={desktop_val!r}")
                    else:
                        m = _size_components(mobile_val)
                        d = _size_components(desktop_val)
                        if (m is None or d is None or len(m) != len(d)
                                or any(mu != du or mv >= dv
                                       for (mv, mu), (dv, du)
                                       in zip(m, d))):
                            problems.append(
                                f"mobile wordmark token {mobile_token} "
                                f"({mobile_val}) is not below the "
                                f"desktop token {desktop_token} "
                                f"({desktop_val}) at every size "
                                f"component")
    if problems:
        return (name, False, "; ".join(problems))
    return (name, True,
            f".hero .tile--cta display: flex + justify-content: "
            f"center; .hero .wordmark {mobile_token} ({mobile_val}) "
            f"below desktop {desktop_token} ({desktop_val}) in the "
            f"first <=700px block")


def check_separator_exception():
    """Task 9: the codified "·" separator exception (plan Global
    Constraints, Omar's instruction, approval to Task 9). The
    baseline check allows at most 2 extra "·" separator text nodes
    over the baseline count, and ONLY inside .links-strip. Any
    additional "·" (a 3rd extra, or one anywhere outside
    .links-strip) = FAIL.

    This must be an explicit assertion, not a silent tolerance: the
    baseline check's new-text test only requires each current chunk
    to occur somewhere in the baseline joined text, and "·" already
    occurs inside longer baseline chunks ("n8n · Supabase ..."), so
    a bare "·" chunk would slip through it. Task 3 added exactly 2
    standalone "·" nodes (the .links-strip separators, text count
    414 -> 416); the baseline snapshot itself holds 0 standalone
    "·" chunks, so any standalone "·" outside .links-strip is by
    definition an unallowed extra. Only chunks equal to "·" after
    whitespace normalisation count -- "·" embedded in a longer
    chunk (e.g. "مواسم الخيرات · Mawasem El-Kheirat") is ordinary
    baseline text, not a separator node."""
    name = "separator_exception"
    if not SNAPSHOT.exists():
        return (name, False,
                "checks/baseline_snapshot.json missing -- cannot count "
                "baseline '·' nodes")
    try:
        baseline = json.loads(SNAPSHOT.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError) as exc:
        return (name, False, f"baseline_snapshot.json unreadable: {exc}")
    base_dots = sum(1 for t in baseline.get("texts", []) if t == "·")
    html = _read_html()
    current = extract_snapshot_data(html)
    total = sum(1 for t in current["texts"] if t == "·")
    inside = 0
    strip_found = False
    for match in re.finditer(r'class="links-strip"[^>]*>(.*?)</div>',
                             html, re.S):
        strip_found = True
        strip_texts = extract_snapshot_data(match.group(1))["texts"]
        inside += sum(1 for t in strip_texts if t == "·")
    outside = total - inside
    extra = total - base_dots
    problems = []
    if not strip_found:
        problems.append(".links-strip not found")
    if outside > 0:
        problems.append(f"{outside} standalone '·' separator node(s) "
                        f"outside .links-strip -- separators are "
                        f"allowed only inside .links-strip")
    if extra > 2:
        problems.append(f"{extra} extra standalone '·' node(s) over "
                        f"the baseline count {base_dots}, allowed at "
                        f"most 2")
    if problems:
        return (name, False, "; ".join(problems))
    return (name, True,
            f"baseline {base_dots} standalone '·' node(s), current "
            f"{total} ({inside} inside .links-strip, {outside} "
            f"outside); {extra} extra, allowed at most 2")


def test_report_exists():
    """Task 10 Step 1 (brief verbatim assertions, adapted to the
    checker's (name, ok, detail) tuple convention): checks/REPORT.md
    exists and contains "10-second test" and "Tab order"."""
    name = "report_exists"
    if not os.path.exists("checks/REPORT.md"):
        return (name, False, "checks/REPORT.md does not exist yet")
    report = open("checks/REPORT.md", encoding="utf-8").read()
    missing = [s for s in ("10-second test", "Tab order")
               if s not in report]
    if missing:
        return (name, False,
                "REPORT.md missing: " + ", ".join(missing))
    return (name, True,
            'REPORT.md exists and contains "10-second test" and '
            '"Tab order"')


def main(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    if argv and argv[0] == "--snapshot":
        if SNAPSHOT.exists():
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
               check_stats_order(), check_hero_bento(), check_grid_sums(),
               check_tablet_sums(), check_grid_rules(), check_physical_props(),
               check_anchors(), check_bento_classes_present(),
               check_bento_tokens(),
               check_about_services_experience_bento(),
               check_task4_review_fixes(), check_case_bento(),
               check_systems_bento(), check_projects_bento(),
               check_task8_sections(), check_cta_and_js_selectors(),
               check_hero_cta_css(),
               check_separator_exception(), test_report_exists()]
    for check_name, ok, detail in results:
        print(("PASS" if ok else "FAIL") + f" {check_name}: {detail}")
    return 0 if all(r[1] for r in results) else 1


if __name__ == "__main__":
    sys.exit(main())
