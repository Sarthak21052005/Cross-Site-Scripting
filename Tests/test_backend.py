from app import create_app
from detection_phase.feature_extractor import extract_js_features_from_response
from detection_phase.sanitizer_and_alert import sanitizehtmlresponse


def test_extracts_event_handler_and_javascript_url():
    result = extract_js_features_from_response(
        '<button onclick="go()">x</button><a href="javascript:go()">link</a>'
    )
    assert result["features"]["event_handlers"] == 1
    assert result["features"]["javascript_urls"] == 1


def test_esprima_finds_html_sink_when_parser_available():
    result = extract_js_features_from_response(
        "<script>element.innerHTML = userInput;</script>"
    )
    assert result["features"]["inline_scripts"] == 1
    # If Esprima is installed (it is in requirements), AST should identify the sink.
    assert any(item["type"] == "html_injection_sink" for item in result["findings"])


def test_sanitizer_removes_script_event_and_javascript_url():
    result = sanitizehtmlresponse(
        '<script>run()</script><img src="javascript:run()" onerror="run()">'
    )
    assert "<script" not in result["html"].lower()
    assert "onerror" not in result["html"].lower()
    assert "javascript:" not in result["html"].lower()
    assert result["changed"] is True


def test_health_endpoint():
    client = create_app().test_client()
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.get_json()["status"] == "ok"


def test_analyze_rejects_private_target():
    client = create_app().test_client()
    response = client.post("/api/analyze", json={"url": "http://127.0.0.1"})
    assert response.status_code == 400
