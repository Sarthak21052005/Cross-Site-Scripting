"""JavaScript/HTML sensor backed by the structured feature extractor."""
from .feature_extractor import extract_js_features_from_response


def javascript_sensor(html_content: str) -> dict:
    result = extract_js_features_from_response(html_content)
    return {
        "suspicious": any(
            finding["severity"] in {"medium", "high"}
            for finding in result["findings"]
        ),
        "findings": result["findings"],
        "features": result["features"],
    }
