"""Esprima-based JavaScript tokenization, parsing and a basic statement graph."""
import esprima


def lexical_analyzer(js_code: str):
    return [
        {"type": token.type, "value": token.value, "line": token.loc.start.line}
        for token in esprima.tokenize(js_code, {"loc": True})
    ]


def parse_js(js_code: str):
    return esprima.parseScript(js_code, {"loc": True, "range": True, "tolerant": True}).toDict()


def generate_cfg(ast: dict):
    """Create a lightweight sequential statement graph (not a full path-sensitive CFG)."""
    body = ast.get("body", [])
    graph = []
    for index, node in enumerate(body):
        graph.append({
            "id": index,
            "statement_type": node.get("type"),
            "line": node.get("loc", {}).get("start", {}).get("line"),
            "next": index + 1 if index + 1 < len(body) else None,
        })
    return graph
