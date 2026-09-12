"""HTML and JavaScript feature extraction. Esprima is used for JS AST inspection."""
from __future__ import annotations

from bs4 import BeautifulSoup

try:
    import esprima
except ImportError:
    esprima = None


ENCODED_MARKERS = (
    r"\\x3c", r"\\u003c", "%3c", "&#x3c;", "&#60;", "&lt;", "+adw-"
)
SUSPICIOUS_CALLS = {"eval", "Function", "document.write", "document.writeln"}
HTML_SINKS = {"innerHTML", "outerHTML", "insertAdjacentHTML"}


def _member_name(node):
    """Return a dotted name when the whole member chain is statically nameable."""
    if not isinstance(node, dict):
        return None
    if node.get("type") == "Identifier":
        return node.get("name")
    if node.get("type") == "MemberExpression":
        obj = _member_name(node.get("object"))
        prop = _property_name(node)
        return f"{obj}.{prop}" if obj and prop else None
    return None


def _property_name(member_node):
    """Get a MemberExpression property without requiring its object to be an Identifier.

    This is important for expressions such as
    document.getElementById("output").innerHTML, where the object is a CallExpression.
    """
    if not isinstance(member_node, dict) or member_node.get("type") != "MemberExpression":
        return None
    prop = member_node.get("property")
    if not isinstance(prop, dict):
        return None
    if prop.get("type") == "Identifier":
        return prop.get("name")
    if prop.get("type") == "Literal":
        value = prop.get("value")
        return value if isinstance(value, str) else None
    return None


def _walk_ast(node):
    if isinstance(node, dict):
        yield node
        for value in node.values():
            yield from _walk_ast(value)
    elif isinstance(node, list):
        for value in node:
            yield from _walk_ast(value)


def analyze_javascript(source: str, script_index: int = 0) -> dict:
    result = {"parsed": False, "parser": "Esprima", "indicators": [], "error": None}
    if not source.strip():
        return result
    if esprima is None:
        result["parser"] = "unavailable"
        result["error"] = "Install the 'esprima' Python package to enable AST analysis."
        return result

    try:
        ast = esprima.parseScript(source, {"loc": True, "tolerant": True}).toDict()
        result["parsed"] = True
        for node in _walk_ast(ast):
            node_type = node.get("type")
            loc = node.get("loc", {}).get("start", {})
            line = loc.get("line")
            indicator = None

            if node_type == "CallExpression":
                callee_node = node.get("callee")
                callee = _member_name(callee_node)
                args = node.get("arguments", [])

                if callee in SUSPICIOUS_CALLS:
                    indicator = {
                        "kind": "dynamic_code_or_document_write",
                        "detail": f"Call to {callee}",
                        "severity": "medium" if callee in {"eval", "Function"} else "low",
                    }
                elif (
                    isinstance(callee_node, dict)
                    and callee_node.get("type") == "MemberExpression"
                    and _property_name(callee_node) == "insertAdjacentHTML"
                ):
                    indicator = {
                        "kind": "html_injection_sink",
                        "detail": "Call to insertAdjacentHTML",
                        "severity": "medium",
                    }
                elif callee in {"setTimeout", "setInterval"} and args:
                    first = args[0]
                    if first.get("type") == "Literal" and isinstance(first.get("value"), str):
                        indicator = {
                            "kind": "string_timer",
                            "detail": f"{callee} receives a string argument",
                            "severity": "medium",
                        }

            elif node_type == "AssignmentExpression":
                left = node.get("left")
                if (
                    isinstance(left, dict)
                    and left.get("type") == "MemberExpression"
                    and _property_name(left) in {"innerHTML", "outerHTML"}
                ):
                    sink = _property_name(left)
                    indicator = {
                        "kind": "html_injection_sink",
                        "detail": f"Assignment to {sink}",
                        "severity": "medium",
                    }

            if indicator:
                indicator["script_index"] = script_index
                if line is not None:
                    indicator["line"] = line
                result["indicators"].append(indicator)

    except Exception as exc:
        result["error"] = f"JavaScript parse failed: {exc.__class__.__name__}"
    return result


def extract_js_features_from_response(html_content: str) -> dict:
    soup = BeautifulSoup(html_content or "", "html.parser")
    scripts = soup.find_all("script")
    inline_sources = [
        script.get_text() for script in scripts
        if not script.get("src") and script.get_text(strip=False)
    ]
    external_scripts = [script.get("src") for script in scripts if script.get("src")]

    event_handlers = []
    for tag in soup.find_all(True):
        for attr, value in tag.attrs.items():
            if attr.lower().startswith("on"):
                event_handlers.append({
                    "tag": tag.name,
                    "attribute": attr,
                    "value": " ".join(value) if isinstance(value, list) else str(value),
                })

    javascript_urls = []
    url_attributes = {"href", "src", "action", "formaction", "xlink:href"}
    for tag in soup.find_all(True):
        for attr in url_attributes:
            value = tag.get(attr)
            if isinstance(value, str) and value.strip().lower().startswith("javascript:"):
                javascript_urls.append({"tag": tag.name, "attribute": attr, "value": value})

    ast_results = [analyze_javascript(source, index) for index, source in enumerate(inline_sources)]
    indicators = [item for parsed in ast_results for item in parsed["indicators"]]

    lowered_html = (html_content or "").lower()
    encoded_matches = [marker for marker in ENCODED_MARKERS if marker in lowered_html]

    parse_failures = sum(1 for item in ast_results if item["error"])
    features = {
        "inline_scripts": len(inline_sources),
        "external_scripts": len(external_scripts),
        "event_handlers": len(event_handlers),
        "javascript_urls": len(javascript_urls),
        "suspicious_js_indicators": len(indicators),
        "encoded_marker_types": len(encoded_matches),
        "javascript_parse_failures": parse_failures,
    }

    findings = []
    for event in event_handlers:
        findings.append({
            "type": "inline_event_handler",
            "severity": "low",
            "evidence": f"<{event['tag']}> has {event['attribute']} attribute",
            "note": "Event handlers are not inherently malicious; inspect their value and data flow.",
        })
    for item in javascript_urls:
        findings.append({
            "type": "javascript_url",
            "severity": "medium",
            "evidence": f"<{item['tag']}> {item['attribute']} uses a javascript: URL",
        })
    for item in indicators:
        findings.append({
            "type": item["kind"],
            "severity": item["severity"],
            "evidence": item["detail"],
            "script_index": item["script_index"],
            "line": item.get("line"),
            "note": "Static indicator only; this does not by itself prove an exploitable XSS vulnerability.",
        })
    if encoded_matches:
        findings.append({
            "type": "encoded_markup_marker",
            "severity": "info",
            "evidence": ", ".join(encoded_matches),
            "note": "Encoding may be legitimate. Decode and inspect in its output context before classifying it as XSS.",
        })

    return {
        "features": features,
        "findings": findings,
        "scripts": {"inline": inline_sources, "external": external_scripts},
        "javascript_ast": ast_results,
    }
