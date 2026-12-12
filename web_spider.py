"""Small, bounded single-page crawler used by the backend analysis pipeline."""
from bs4 import BeautifulSoup
from safe_http import fetch_public_url
from js_extractor import extract_js_behavior_types
from detection_phase.feature_extractor import analyze_javascript


def crawl_website(url):
    fetched = fetch_public_url(url)
    soup = BeautifulSoup(fetched["text"], "html.parser")
    extracted = extract_js_behavior_types(soup, fetched["url"])

    script_analysis = []
    for script in extracted["scripts"]:
        if script["kind"] == "inline":
            script_analysis.append({
                "name": script["name"],
                **analyze_javascript(script["source"] or ""),
            })

    return {
        "url": fetched["url"],
        "status_code": fetched["status_code"],
        "scripts": extracted["scripts"],
        "event_handlers": extracted["event_handlers"],
        "javascript_urls": extracted["javascript_urls"],
        "inline_script_analysis": script_analysis,
    }


if __name__ == "__main__":
    import argparse, json
    parser = argparse.ArgumentParser(description="Analyze one authorized public webpage.")
    parser.add_argument("url")
    args = parser.parse_args()
    print(json.dumps(crawl_website(args.url), indent=2))
