"""Extract script sources and executable HTML attributes from a parsed page."""
from urllib.parse import urljoin
from bs4 import BeautifulSoup


def is_event_handler(attr_name: str) -> bool:
    return attr_name.lower().startswith("on")


def extract_js_behavior_types(soup: BeautifulSoup, base_url: str) -> dict:
    scripts = []
    event_handlers = []
    javascript_urls = []

    for index, tag in enumerate(soup.find_all("script"), start=1):
        src = tag.get("src")
        if src:
            scripts.append({
                "name": f"external_script_{index}.js",
                "kind": "external",
                "url": urljoin(base_url, src),
                "source": None,
            })
        else:
            scripts.append({
                "name": f"inline_script_{index}.js",
                "kind": "inline",
                "url": None,
                "source": tag.get_text(),
            })

    for tag in soup.find_all(True):
        for attr, value in tag.attrs.items():
            if is_event_handler(attr):
                event_handlers.append({
                    "tag": tag.name, "attribute": attr,
                    "value": " ".join(value) if isinstance(value, list) else str(value),
                })
            if attr.lower() in {"href", "src", "action", "formaction", "xlink:href"}:
                values = value if isinstance(value, list) else [value]
                for item in values:
                    if isinstance(item, str) and item.strip().lower().startswith("javascript:"):
                        javascript_urls.append({
                            "tag": tag.name, "attribute": attr, "value": item,
                        })

    return {
        "scripts": scripts,
        "event_handlers": event_handlers,
        "javascript_urls": javascript_urls,
    }
