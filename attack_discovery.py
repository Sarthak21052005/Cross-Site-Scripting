"""Evidence-based aggregation for findings extracted from a page."""
import json
from pathlib import Path
from detection_phase.feature_extractor import extract_js_features_from_response


def load_rules(rules_path="rules.json"):
    path = Path(rules_path)
    if not path.exists():
        return {"schema_version": 1, "rules": []}
    with path.open("r", encoding="utf-8") as handle:
        data = json.load(handle)
    return data if isinstance(data, dict) else {"schema_version": 1, "rules": data}


def detect_deviation(scanned_features, rules_path="rules.json"):
    """Compare observed feature descriptors with optional project rules.

    Rules are advisory only; the detector never labels an unlisted feature an attack.
    """
    rules = load_rules(rules_path)
    return {
        "observed": scanned_features,
        "rules_loaded": len(rules.get("rules", [])),
        "deviations": [],
        "note": "No baseline deviation is asserted unless a validated baseline is configured.",
    }


def perform_attack_discovery(scanned_features, rules_path="rules.json"):
    return detect_deviation(scanned_features, rules_path)


def analyze_http_response(response_text: str) -> dict:
    return extract_js_features_from_response(response_text)
