from flask import Flask, request, jsonify
import os
import sys
import logging
from functools import wraps

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Path configuration
project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, project_root)

# Security imports
from detection_phase.http_response_deviation_detector import analyze_url_response
from detection_phase.sanitizer_and_alerts import sanitize_html_response

app = Flask(__name__)
app.config.update({
    'JSON_SORT_KEYS': False,
    'JSON_AS_ASCII': False,
    'DEBUG': False  # Disable in production
})

# Security headers middleware
@app.after_request
def add_security_headers(response):
    headers = {
        'Content-Security-Policy': "default-src 'none';",
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY'
    }
    for header, value in headers.items():
        response.headers[header] = value
    return response

def validate_input(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        data = request.get_json() or {}
        url = data.get('url', '')
        
        if not url:
            return jsonify({"error": "URL parameter is required"}), 400
            
        if len(url) > 2048:
            return jsonify({"error": "URL exceeds maximum length (2048 characters)"}), 400
            
        if not url.startswith(('http://', 'https://')):
            return jsonify({"error": "Invalid URL scheme - must be HTTP/HTTPS"}), 400
            
        return f(*args, **kwargs)
    return wrapper

@app.route("/api/analyze", methods=["POST"])
@validate_input
def analyze():
    try:
        data = request.get_json()
        url = data['url']
        logger.info(f"Processing URL: {url}")

        analysis_result = analyze_url_response(url)
        
        deviation_detected = any([
            analysis_result["tag_context_result"] != (1, 0),
            analysis_result["attribute_context_result"] != (1, 1),
            analysis_result["encoded_variants_detected"]
        ])

        response_data = {
            "deviation_detected": deviation_detected,
            "features": analysis_result["extracted_features"],
            "sanitized": False
        }

        if deviation_detected:
            logger.warning(f"XSS deviation detected in {url}")
            response_data.update({
                "sanitized": True,
                "sanitized_html": sanitize_html_response(url)
            })

        return jsonify(response_data)

    except Exception as e:
        logger.error(f"Analysis failed: {str(e)}", exc_info=True)
        return jsonify({"error": "Internal server error"}), 500

if __name__ == "__main__":
    from waitress import serve
    serve(app, host="0.0.0.0", port=5000)
