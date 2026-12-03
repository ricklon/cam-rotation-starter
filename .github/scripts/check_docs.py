#!/usr/bin/env python3
"""Repository docs checks, run by CI (.github/workflows/ci.yml). Standard library only.

1. Every relative Markdown link (and image) resolves to a file or folder in the
   repo, and every #anchor matches a heading in the target file, using GitHub's
   heading slugs.
2. Every story JSON file under classroom/ parses.
3. For each drive, the wire IDs in drives/<drive>/docs/cut-list.csv match the
   wire IDs in drives/<drive>/docs/wiring.md (the first column of its tables
   headed "Wire").

Run from anywhere: python .github/scripts/check_docs.py
Exits 1 and lists every problem if any check fails.
"""
from __future__ import annotations

import csv
import json
import re
import sys
import unicodedata
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[2]
SKIP_DIRS = {".git", "node_modules", "build", "managed_components", "dist", ".claude"}

# Wire IDs as they appear in cut lists: W1, L2, J1 ...
WIRE_ID = re.compile(r"^[WLJ]\d+$")

errors: list[str] = []
warnings: list[str] = []


def rel(p: Path) -> str:
    return p.relative_to(ROOT).as_posix()


def markdown_files() -> list[Path]:
    out = []
    for p in ROOT.rglob("*.md"):
        if any(part in SKIP_DIRS for part in p.relative_to(ROOT).parts):
            continue
        out.append(p)
    return sorted(out)


# --- Markdown parsing ------------------------------------------------------

FENCE = re.compile(r"^\s*(```|~~~)")


def strip_code(text: str) -> list[tuple[int, str]]:
    """Lines outside fenced code blocks, with inline code spans blanked."""
    lines = []
    in_fence = None
    for n, line in enumerate(text.splitlines(), 1):
        m = FENCE.match(line)
        if m:
            if in_fence is None:
                in_fence = m.group(1)
            elif m.group(1) == in_fence:
                in_fence = None
            continue
        if in_fence:
            continue
        lines.append((n, re.sub(r"`[^`]*`", lambda s: " " * len(s.group(0)), line)))
    return lines


def github_slug(heading: str) -> str:
    """GitHub's anchor for a heading: lower-case, drop punctuation, spaces to '-'."""
    s = heading.strip()
    s = re.sub(r"!\[([^\]]*)\]\([^)]*\)", r"\1", s)  # images -> alt text
    s = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", s)  # links -> text
    s = re.sub(r"<[^>]+>", "", s)  # html tags
    s = s.replace("`", "")
    s = s.lower()
    out = []
    for ch in s:
        cat = unicodedata.category(ch)
        if ch in "-_ ":
            out.append("-" if ch == " " else ch)
        elif cat[0] in ("L", "N") or cat in ("Mn", "Mc"):
            out.append(ch)
        # everything else (punctuation, symbols) is dropped
    return "".join(out)


_anchor_cache: dict[Path, set[str]] = {}


def anchors(path: Path) -> set[str]:
    if path in _anchor_cache:
        return _anchor_cache[path]
    found: set[str] = set()
    counts: dict[str, int] = {}
    text = path.read_text(encoding="utf-8")
    for _, line in strip_code(text):
        m = re.match(r"^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$", line)
        if m:
            base = github_slug(m.group(2))
            n = counts.get(base, 0)
            counts[base] = n + 1
            found.add(base if n == 0 else f"{base}-{n}")
        # explicit HTML anchors
        for a in re.finditer(r'<a\s+(?:name|id)="([^"]+)"', line):
            found.add(a.group(1))
    _anchor_cache[path] = found
    return found


# [text](target) and ![alt](target); target may be <...> or end at whitespace/")".
INLINE_LINK = re.compile(r"!?\[(?:[^\[\]]|\[[^\]]*\])*\]\(\s*(<[^>]*>|[^)\s]+)(?:\s+\"[^\"]*\")?\s*\)")
REF_DEF = re.compile(r"^\s{0,3}\[[^\]]+\]:\s*(\S+)")
HTML_ATTR = re.compile(r"""<(?:a|img)\b[^>]*?\b(?:href|src)=["']([^"']+)["']""", re.I)


def link_targets(text: str):
    for n, line in strip_code(text):
        for m in INLINE_LINK.finditer(line):
            yield n, m.group(1).strip("<>")
        m = REF_DEF.match(line)
        if m:
            yield n, m.group(1).strip("<>")
        for m in HTML_ATTR.finditer(line):
            yield n, m.group(1)


def check_links() -> int:
    count = 0
    for md in markdown_files():
        text = md.read_text(encoding="utf-8")
        for n, target in link_targets(text):
            if re.match(r"^[a-z][a-z0-9+.-]*:", target, re.I) or target.startswith("//"):
                continue  # http:, https:, mailto: ...
            count += 1
            path_part, _, anchor = target.partition("#")
            path_part = unquote(path_part.split("?", 1)[0])
            where = f"{rel(md)}:{n}"
            if path_part:
                if path_part.startswith("/"):
                    dest = ROOT / path_part.lstrip("/")
                else:
                    dest = (md.parent / path_part).resolve()
                if not dest.exists():
                    errors.append(f"{where}: broken link '{target}' (no {path_part})")
                    continue
            else:
                dest = md
            if anchor:
                if dest.is_dir() or dest.suffix.lower() != ".md":
                    if re.fullmatch(r"L\d+(-L\d+)?", anchor):
                        continue  # line anchors on source files
                    warnings.append(f"{where}: anchor '#{anchor}' on non-Markdown target '{path_part}' not checked")
                    continue
                if unquote(anchor).lower() not in anchors(dest):
                    errors.append(f"{where}: no heading for '#{anchor}' in {rel(dest)}")
    return count


# --- Story JSON ------------------------------------------------------------

def check_stories() -> int:
    files = sorted((ROOT / "classroom").rglob("*.json"))
    for f in files:
        try:
            json.loads(f.read_text(encoding="utf-8"))
        except (ValueError, UnicodeDecodeError) as e:
            errors.append(f"{rel(f)}: invalid JSON: {e}")
    return len(files)


# --- Wire IDs ----------------------------------------------------------------

def split_row(line: str) -> list[str]:
    cells = line.strip().strip("|").split("|")
    return [c.strip() for c in cells]


def wiring_ids(path: Path) -> set[str]:
    """First-column IDs of every table whose first header cell is 'Wire'."""
    ids: set[str] = set()
    in_wire_table = False
    prev_header = None
    for _, line in strip_code(path.read_text(encoding="utf-8")):
        if not line.lstrip().startswith("|"):
            in_wire_table = False
            prev_header = None
            continue
        cells = split_row(line)
        if prev_header is not None and all(re.fullmatch(r":?-+:?", c) for c in cells if c):
            in_wire_table = prev_header[0].strip("* ").lower() == "wire"
            prev_header = None
            continue
        if prev_header is None and not in_wire_table:
            prev_header = cells
            continue
        if in_wire_table:
            first = cells[0].strip("* ")
            if WIRE_ID.match(first):
                ids.add(first)
    return ids


def cut_list_ids(path: Path) -> set[str]:
    ids: set[str] = set()
    with path.open(encoding="utf-8", newline="") as fh:
        rows = list(csv.reader(fh))
    header, body = rows[0], rows[1:]
    for i, row in enumerate(body, 2):
        if not row or not row[0].strip():
            continue
        if len(row) != len(header):
            warnings.append(
                f"{rel(path)}:{i}: {len(row)} fields, header has {len(header)} (unquoted comma?)"
            )
        ids.add(row[0].strip())
    return ids


def check_wires() -> int:
    drives = sorted(p for p in (ROOT / "drives").iterdir() if p.is_dir())
    for d in drives:
        cut = d / "docs" / "cut-list.csv"
        wiring = d / "docs" / "wiring.md"
        if not cut.exists() or not wiring.exists():
            continue
        c_ids = cut_list_ids(cut)
        w_ids = wiring_ids(wiring)
        if not w_ids:
            errors.append(f"{rel(wiring)}: no wire table found (a table whose first header cell is 'Wire')")
            continue
        for wid in sorted(c_ids - w_ids, key=natural):
            errors.append(f"{rel(cut)}: wire {wid} is not in {rel(wiring)}")
        for wid in sorted(w_ids - c_ids, key=natural):
            errors.append(f"{rel(wiring)}: wire {wid} is not in {rel(cut)}")
    return len(drives)


def natural(s: str):
    return [int(t) if t.isdigit() else t for t in re.split(r"(\d+)", s)]


def main() -> int:
    n_links = check_links()
    n_stories = check_stories()
    n_drives = check_wires()
    print(f"Checked {n_links} relative links, {n_stories} story files, {n_drives} drives' wire lists.")
    for w in warnings:
        print(f"warning: {w}")
    for e in errors:
        print(f"error: {e}")
    if errors:
        print(f"{len(errors)} problem(s) found.")
        return 1
    print("All docs checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
