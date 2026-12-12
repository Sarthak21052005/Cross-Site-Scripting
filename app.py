"""Flask API for the XSS research scanner."""
import logging
import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from detection_phase.http_response_deviation_detector import analyze_url_response
from safe_http import FetchError

logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))
logger = logging.getLogger("xss-scanner")


def create_app():
    app = Flask(__name__)
    app.config["MAX_CONTENT_LENGTH"] = 16 * 1024

    allowed_origins = [
        origin.strip()
        for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
        if origin.strip()
    ]
    CORS(app, resources={r"/api/*": {"origins": allowed_origins}})

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "service": "xss-analysis-api"})

    @app.post("/api/analyze")
    def analyze():
        if not request.is_json:
            return jsonify({"error": "Content-Type must be application/json."}), 415

        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return jsonify({"error": "Request body must be a JSON object."}), 400

        url = data.get("url")
        if not isinstance(url, str) or not url.strip():
            return jsonify({"error": "A non-empty URL is required."}), 400

        try:
            result = analyze_url_response(url)
            return jsonify({
                "success": True,
                "deviation_detected": result["deviation_detected"],
                "url": result["url"],
                "status_code": result["status_code"],
                "content_type": result["content_type"],
                "features": result["features"],
                "findings": result["findings"],
                "javascript_ast": result["javascript_ast"],
                "external_script_analysis": result["external_script_analysis"],
                "sanitized": result["sanitization"]["changed"],
                "sanitized_html": result["sanitization"]["html"],
                "sanitization_details": result["sanitization"]["removed"],
                "note": result["note"],
            })

        except FetchError as exc:
            return jsonify({"success": False, "error": str(exc)}), 400
        except Exception:
            logger.exception("Unexpected analysis failure")
            return jsonify({
                "success": False,
                "error": "Analysis failed due to an internal server error.",
            }), 500

    return app


app = create_app()

if __name__ == "__main__":
    app.run(
        host=os.getenv("FLASK_HOST", "127.0.0.1"),
        port=int(os.getenv("FLASK_PORT", "5000")),
        debug=os.getenv("FLASK_DEBUG", "false").lower() == "true",
    )
