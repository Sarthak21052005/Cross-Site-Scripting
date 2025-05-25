import re
from html import unescape
from feature_extractor import extract_js_features_from_response
import requests
from sanitizer_and_alerts import sanitize_html_response 
from attack_discovery import analyze_http_response
# Encoded variants of '<'
ENCODED_VARIANTS = {
    r"\\x3C", r"\\<", r"\\u003c", r"%3C",
    r"&#x3c;", r"&#X3c;", r"&#x03c;", r"&#060;", r"&#0060;",
    "&lt;", "&LT;", "+ADw-"
}

# Rules table (simplified from Table 6, 7)
RULES = {
    'tag_text': {
        'expected': (1, 0),
        'attacks': [
            {'pattern': r"<script>alert\(\"XSS\"\)</script>", 'result': (2, 0)},
        ]
    },
    'attribute_value': {
        'expected': (1, 1),
        'attacks': [
            {'pattern': r"id1\" onfocus=\"foo\(\)\"", 'result': (1, 2)},
        ]
    }
}

def detect_encoded_injection(js_code: str) -> bool:
    """
    Detects if JavaScript code contains obfuscated variants of "<"
    """
    for variant in ENCODED_VARIANTS:
        if re.search(re.escape(variant), js_code, re.IGNORECASE):
            return True
    return False


def detect_xss_deviation(js_code: str, context_type: str) -> tuple:
    """
    Detects deviations based on rule set
    """
    expected = RULES.get(context_type, {}).get('expected')
    for attack in RULES.get(context_type, {}).get('attacks', []):
        if re.search(attack['pattern'], js_code):
            return attack['result']
    return expected

def analyze_http_response(response_text: str) -> dict:
    """
    Core analysis function for HTTP response content.
    """
    extracted_features = extract_js_features_from_response(response_text)

    results = {
        "encoded_variants_detected": detect_encoded_injection(response_text),
        "tag_context_result": detect_xss_deviation(response_text, "tag_text"),
        "attribute_context_result": detect_xss_deviation(response_text, "attribute_value"),
        "extracted_features": extracted_features  # <- New addition
    }
    return results
def analyze_url_response(url):
    try:
        response = requests.get(url)
        html_content = response.text

        # Analyze for deviation
        analysis = analyze_http_response(html_content)

        print("XSS Deviation Analysis Results:", analysis)

        if analysis["encoded_variants_detected"] or \
           analysis["tag_context_result"] != (1, 0) or \
           analysis["attribute_context_result"] != (1, 1):
            print("[!] Deviation Detected – Starting Sanitization...")
            sanitized_html, alert = sanitize_html_response(html_content)
            print("[Sanitized HTML Preview]:", sanitized_html[:500])  # preview only
            if alert:
                print("[Alert]: Potential XSS attempt neutralized and sanitized.")
            return sanitized_html
        else:
            print("[OK] No deviation detected. Response is clean.")
            return html_content

    except Exception as e:
        print(f"[Error] Failed to analyze {url}: {e}")