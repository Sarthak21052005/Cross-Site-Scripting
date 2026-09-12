"""Fetch and analyze a public page; report indicators rather than simulated verdicts."""
from safe_http import fetch_public_url
from .feature_extractor import extract_js_features_from_response, analyze_javascript
from bs4 import BeautifulSoup
from urllib.parse import urljoin
from .sanitizer_and_alert import sanitizehtmlresponse


def detect_encoded_injection(content: str) -> bool:
    markers = (r"\x3c", r"\u003c", "%3c", "&#x3c;", "&#60;", "&lt;", "+adw-")
    lowered = (content or "").lower()
    return any(marker in lowered for marker in markers)


def detect_xss_deviation(js_code: str, context_type: str = "script") -> dict:
    """Compatibility helper: returns heuristic indicators, not a fabricated tuple."""
    analysis = extract_js_features_from_response(f"<script>{js_code}</script>")
    return {
        "context": context_type,
        "indicators": analysis["findings"],
        "indicator_detected": bool(analysis["findings"]),
    }


def analyze_url_response(url: str) -> dict:
    fetched = fetch_public_url(url)
    analysis = extract_js_features_from_response(fetched["text"])

    # Analyze a bounded number of external scripts with the same safe fetcher.
    soup = BeautifulSoup(fetched["text"], "html.parser")
    external_script_analysis = []
    for index, script_tag in enumerate(soup.find_all("script", src=True)[:10], start=1):
        script_url = urljoin(fetched["url"], script_tag.get("src", ""))
        try:
            external_response = fetch_public_url(script_url, max_bytes=1_000_000)
            parsed_script = analyze_javascript(external_response["text"], index)
            external_script_analysis.append({
                "url": external_response["url"],
                **parsed_script,
            })
            for indicator in parsed_script["indicators"]:
                analysis["findings"].append({
                    "type": indicator["kind"],
                    "severity": indicator["severity"],
                    "evidence": indicator["detail"],
                    "script_index": index,
                    "line": indicator.get("line"),
                    "source": external_response["url"],
                    "note": "Static indicator only; this does not by itself prove an exploitable XSS vulnerability.",
                })
                analysis["features"]["suspicious_js_indicators"] += 1
        except Exception as exc:
            external_script_analysis.append({
                "url": script_url,
                "parsed": False,
                "error": str(exc),
            })

    analysis["features"]["external_scripts_analyzed"] = len(external_script_analysis)
    analysis["external_script_analysis"] = external_script_analysis

    suspicious = any(
        item["severity"] in {"medium", "high"}
        for item in analysis["findings"]
    )
    sanitized = sanitizehtmlresponse(fetched["text"]) if suspicious else {
        "html": None, "changed": False, "removed": []
    }

    return {
        "url": fetched["url"],
        "status_code": fetched["status_code"],
        "content_type": fetched["content_type"],
        "bytes_received": fetched["bytes_received"],
        "features": analysis["features"],
        "findings": analysis["findings"],
        "javascript_ast": analysis["javascript_ast"],
        "external_script_analysis": analysis["external_script_analysis"],
        "deviation_detected": suspicious,
        "sanitization": sanitized,
        "note": "Static indicators are heuristic and do not establish exploitability. Dynamic testing requires explicit authorization and a controlled test environment.",
    }
