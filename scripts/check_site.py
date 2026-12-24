#!/usr/bin/env python3
"""Check repository-local references and basic static page structure."""

from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import re
import shutil
import subprocess
import sys
from urllib.parse import quote, unquote, urljoin, urlsplit


ROOT = Path(__file__).resolve().parents[1]
PAGES_HOST = "felixjiashengfu.github.io"
PAGES_PREFIX = "/statistical-mechanics/"
PAGES_URL = f"https://{PAGES_HOST}{PAGES_PREFIX}"
JS_TYPES = {"", "module", "text/javascript", "application/javascript"}
CSS_URL = re.compile(r"url\(\s*(?:\"([^\"]*)\"|'([^']*)'|([^\s)]+))\s*\)", re.IGNORECASE)
MARKDOWN_LINK = re.compile(r"(?<!\\)\[(?:\\.|[^\]\\\n])*\]\(\s*(?:<([^>\n]+)>|([^\s)]+))")


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.doctype = False
        self.lang = ""
        self.metadata = {}
        self.titles = []
        self.headings = 0
        self.ids = Counter()
        self.named_anchors = set()
        self.id_references = []
        self.links = []
        self.styles = []
        self.scripts = []
        self.script_type = None
        self.capture = None
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_decl(self, declaration):
        self.doctype |= declaration.lower().split() == ["doctype", "html"]

    def handle_starttag(self, tag, attributes):
        attrs = {key: value or "" for key, value in attributes}
        line, _ = self.getpos()
        if tag == "html":
            self.lang = attrs.get("lang", "").strip()
        elif tag == "meta":
            if "charset" in attrs:
                self.metadata["charset"] = attrs["charset"].lower().strip()
            if "name" in attrs:
                self.metadata[attrs["name"].lower()] = attrs.get("content", "").strip()
        elif tag == "h1":
            self.headings += 1
        elif tag == "a" and attrs.get("name"):
            self.named_anchors.add(attrs["name"])

        if "id" in attrs:
            self.ids[attrs["id"]] += 1
        id_attributes = ("aria-labelledby", "aria-describedby", "aria-controls")
        if tag in ("label", "output"):
            id_attributes += ("for",)
        for name in id_attributes:
            if name in attrs:
                self.id_references.extend((line, name, word) for word in attrs[name].split())
        for name in ("href", "src", "poster", "data"):
            if name in attrs and (name != "data" or tag == "object"):
                self.links.append((line, attrs[name]))

        if tag == "script":
            self.script_type = attrs.get("type", "").split(";", 1)[0].lower().strip()
            if self.script_type in JS_TYPES:
                self.scripts.append((line, self.script_type, attrs.get("src"), []))
        if tag in ("title", "style", "script"):
            self.capture = tag

    def handle_data(self, data):
        if self.capture == "title":
            self.titles.append(data)
        elif self.capture == "style":
            self.styles.append((self.getpos()[0], data))
        elif self.capture == "script" and self.script_type in JS_TYPES:
            self.scripts[-1][3].append(data)

    def handle_endtag(self, tag):
        if tag == self.capture:
            self.capture = None


def css_links(source, first_line=1):
    # Preserve newlines so diagnostics point to the stylesheet that owns the URL.
    source = re.sub(r"/\*.*?\*/", lambda match: "\n" * match[0].count("\n"), source, flags=re.DOTALL)
    for match in CSS_URL.finditer(source):
        address = next(group for group in match.groups() if group is not None)
        yield first_line + source.count("\n", 0, match.start()), address


def markdown_links(path):
    fence = ""
    for line, content in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        marker = re.match(r"\s*(`{3,}|~{3,})", content)
        if marker:
            if not fence:
                fence = marker[1]
            elif marker[1].startswith(fence):
                fence = ""
            continue
        if not fence:
            content = re.sub(r"`[^`]*`", "", content)
            for match in MARKDOWN_LINK.finditer(content):
                yield line, match[1] or match[2]


def resolve(source, address):
    """Resolve a reference as GitHub Pages does, returning None for another site."""
    base = PAGES_URL + quote(source.relative_to(ROOT).as_posix())
    url = urlsplit(urljoin(base, address.strip()))
    if url.scheme not in {"http", "https"} or url.hostname != PAGES_HOST:
        return None
    if url.path == PAGES_PREFIX.rstrip("/"):
        return ROOT, url.fragment
    if not url.path.startswith(PAGES_PREFIX):
        # Fully qualified links to other project sites on the same host are external.
        if urlsplit(address).netloc:
            return None
        raise ValueError("relative URL leaves the GitHub Pages project directory")
    relative = unquote(url.path[len(PAGES_PREFIX):], errors="strict")
    target = (ROOT / relative).resolve()
    if not target.is_relative_to(ROOT):
        raise ValueError("URL leaves the repository")
    return target, unquote(url.fragment, errors="strict").split(":~:", 1)[0]


def main():
    issues = []

    def report(path, message, line=None):
        location = str(path.relative_to(ROOT))
        issues.append(f"{location}:{line}: {message}" if line else f"{location}: {message}")

    # Source lives at the root or under topics/, assets/ and docs/.
    files = set(ROOT.glob("*.*"))
    for directory in ("topics", "assets", "docs"):
        files.update(path for path in (ROOT / directory).rglob("*") if path.is_file())
    pages = {path: Page(path) for path in sorted(files) if path.suffix.lower() == ".html"}
    home = ROOT / "index.html"
    if home not in pages:
        report(home, "missing site entry point")

    # Every topic keeps the documented layout and stays reachable from both indexes.
    catalogues = [path for path in (home, ROOT / "README.md") if path.is_file()]
    for topic in sorted(path for path in (ROOT / "topics").iterdir() if path.is_dir()):
        for name in ("index.html", "README.md"):
            if not (topic / name).is_file():
                report(topic, f"missing {name}")
        for catalogue in catalogues:
            if f"topics/{topic.name}/" not in catalogue.read_text(encoding="utf-8"):
                report(catalogue, f"topic {topic.name!r} is not listed")

    def check_links(source, links):
        for line, address in links:
            try:
                result = resolve(source, address)
            except ValueError as exc:
                report(source, f"{address!r}: {exc}", line)
                continue
            if result is None:
                continue
            target, fragment = result
            if target.is_dir() and source.suffix.lower() != ".md":
                target /= "index.html"
            if not target.exists():
                report(source, f"missing local target {address!r}", line)
                continue
            if fragment and fragment.lower() != "top" and target in pages:
                page = pages[target]
                if fragment not in page.ids and fragment not in page.named_anchors:
                    report(source, f"missing HTML fragment {address!r}", line)

    node = shutil.which("node")
    script_count = 0
    checked_scripts = set()
    for path, page in pages.items():
        if not page.doctype:
            report(path, "missing HTML5 doctype")
        if not page.lang or page.metadata.get("charset") != "utf-8":
            report(path, "declare the document language and UTF-8 encoding")
        if not page.metadata.get("viewport") or not "".join(page.titles).strip() or not page.headings:
            report(path, "provide a viewport, a title and a main heading")
        for identifier, count in page.ids.items():
            if not identifier or any(char.isspace() for char in identifier):
                report(path, f"invalid id {identifier!r}")
            elif count > 1:
                report(path, f"duplicate id {identifier!r}")
        for line, name, identifier in page.id_references:
            if identifier not in page.ids:
                report(path, f"{name} references missing id {identifier!r}", line)
        check_links(path, page.links)
        for line, source in page.styles:
            check_links(path, css_links(source, line))
        for line, kind, source, chunks in page.scripts:
            if not node:
                break
            target = path
            code = "".join(chunks)
            mode = "module" if kind == "module" else "commonjs"
            if source:
                try:
                    local = resolve(path, source)
                except ValueError:
                    continue  # Already reported by check_links.
                if local is None or not local[0].is_file():
                    continue
                target = local[0]
                script_key = (target, mode)
                if script_key in checked_scripts:
                    continue
                checked_scripts.add(script_key)
                code = target.read_text(encoding="utf-8")
            result = subprocess.run(
                [node, f"--input-type={mode}", "--check"],
                input=code, encoding="utf-8", capture_output=True, check=False,
            )
            script_count += 1
            if result.returncode:
                report(target, f"JavaScript syntax check failed\n{result.stderr.strip()}", line if target == path else None)

    pdf_count = 0
    for path in sorted(files):
        suffix = path.suffix.lower()
        if suffix == ".md":
            check_links(path, markdown_links(path))
        elif suffix == ".css":
            check_links(path, css_links(path.read_text(encoding="utf-8")))
        elif suffix == ".pdf":
            pdf_count += 1
            with path.open("rb") as pdf:
                header = pdf.read(1024)
                pdf.seek(max(path.stat().st_size - 1024, 0))
                if b"%PDF-" not in header or b"%%EOF" not in pdf.read():
                    report(path, "missing PDF signature or end marker")

    if issues:
        print("\n".join(issues), file=sys.stderr)
        return 1
    javascript = f"{script_count} JavaScript blocks/files" if node else "JavaScript syntax skipped (Node.js unavailable)"
    print(f"Checked {len(pages)} HTML pages, {pdf_count} PDFs, local links, and {javascript}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
