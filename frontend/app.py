from flask import Flask, request, jsonify
import sys
import os
from flask_cors import CORS 
# Add the root of the project to sys.path
project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.append(project_root)

# Import your modules
from detection_phase.feature_extractor import extract_js_features_from_response
from detection_phase.http_response_deviation_detector import analyze_url_response
from detection_phase.sanitizer_and_alert import sanitizehtmlresponse

app = Flask(__name__)
CORS(app) 
@app.route("/api/analyze", methods=["POST"])
def analyze():
    try:
        data = request.get_json()
        url = data.get("url")

        if not url:
            return jsonify({"error": "URL is required."}), 400

        print(f"[+] Received URL: {url}")

        # Analyze the URL
        analysis_result = analyze_url_response(url)

        # Check for deviations
        deviation_detected = (
            analysis_result["tag_context_result"] != (1, 0) or
            analysis_result["attribute_context_result"] != (1, 1) or
            analysis_result["encoded_variants_detected"]
        )

        if deviation_detected:
            print("[!] Deviation Detected – Starting Sanitization...")
            sanitized_html = sanitizehtmlresponse(url)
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

    except Exception as e:
        return jsonify({"error": f"Server error: {str(e)}"}), 500

if __name__ == "__main__":
    app.run(debug=True)
