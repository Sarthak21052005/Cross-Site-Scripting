"""Conservative HTML response sanitization for display in the scanner UI.

This is a defense-in-depth transformation, not a substitute for context-aware
output encoding in the application that originally serves the page.
"""
from bs4 import BeautifulSoup
from urllib.parse import urlsplit


URL_ATTRIBUTES = {"href", "src", "action", "formaction", "xlink:href"}
DROP_CONTENT_TAGS = {"script", "iframe", "object", "embed"}


def _unsafe_url(value) -> bool:
    if not isinstance(value, str):
        return False
    normalized = value.strip().replace("\x00", "").lower()
    # Reject active schemes, including whitespace/control-character variants.
    compact = "".join(ch for ch in normalized if ch not in " \t\r\n")
    scheme = urlsplit(compact).scheme.lower()
    return scheme in {"javascript", "vbscript", "data"}


def sanitizehtmlresponse(html_content: str) -> dict:
    soup = BeautifulSoup(html_content or "", "html.parser")
    removed = []

    for tag in soup.find_all(list(DROP_CONTENT_TAGS)):
        removed.append({"action": "removed_element", "element": tag.name})
        tag.decompose()

    for tag in soup.find_all(True):
        for attr, value in list(tag.attrs.items()):
            attr_lower = attr.lower()
            if attr_lower.startswith("on"):
                removed.append({"action": "removed_attribute", "element": tag.name, "attribute": attr})
                del tag.attrs[attr]
            elif attr_lower in URL_ATTRIBUTES and _unsafe_url(value):
                removed.append({"action": "removed_unsafe_url", "element": tag.name, "attribute": attr})
                del tag.attrs[attr]

    sanitized = str(soup)
    return {
        "html": sanitized,
        "changed": bool(removed),
        "removed": removed,
    }


def run_sanitizer_demo():
    sample = '<p onclick="run()">hello</p><script>alert(1)</script>'
    print(sanitizehtmlresponse(sample))


if __name__ == "__main__":
    run_sanitizer_demo()
