from flask import Flask, request, jsonify

# these imports now work because detection_phase/ is a package
from detection_phase.http_response_deviation_detector import analyze_url_response
from detection_phase.features_extractor import extract_js_features_from_response
from detection_phase.sanitizer_and_alerts import sanitize_html_response

app = Flask(__name__)

@app.route("/api/analyze", methods=["POST"])
def analyze():
    data = request.get_json() or {}
    url = data.get("url")
    if not url:
        return jsonify({"error": "URL is required."}), 400

    print(f"[+] Received URL: {url}")

    # Run the detection-phase analyzer
    analysis_result = analyze_url_response(url)

    deviation_detected = (
        analysis_result["tag_context_result"] != (1, 0)
        or analysis_result["attribute_context_result"] != (1, 1)
        or analysis_result["encoded_variants_detected"]
    )

    if deviation_detected:
        print("[!] Deviation Detected – Starting Sanitization...")
        sanitized_html = sanitize_html_response(url)
        return jsonify({
            "deviation_detected": True,
            "features": analysis_result["extracted_features"],
            "sanitized": True,
            "sanitized_html": sanitized_html
        })

    return jsonify({
        "deviation_detected": False,
        "features": analysis_result["extracted_features"],
        "sanitized": False
    })


if __name__ == "__main__":
    # Run this from the XSS Project root:
    #    python Frontend/app.py
    app.run(debug=True)
