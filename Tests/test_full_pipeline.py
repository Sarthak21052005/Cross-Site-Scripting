"""Flask-to-detector integration tests using mocked HTTP responses.

These tests exercise the real API route and analysis pipeline without making
network requests or submitting data to a target site.
"""
import detection_phase.http_response_deviation_detector as detector
from app import create_app


BASE_URL = "https://test.example/"


def fake_response(url, body, content_type="text/html; charset=utf-8"):
    return {
        "url": url,
        "status_code": 200,
        "content_type": content_type,
        "text": body,
        "bytes_received": len(body.encode("utf-8")),
    }


def make_client():
    app = create_app()
    app.config.update(TESTING=True)
    return app.test_client()


def test_api_pipeline_detects_inline_sink_and_returns_sanitized_html(monkeypatch):
    page = (
        "<!doctype html><html><body>"
        "<h1>Demo page</h1>"
        "<script>target.innerHTML = userInput;</script>"
        "<p>Visible content should remain.</p>"
        "</body></html>"
    )

    def mocked_fetch(url, **kwargs):
        assert url == BASE_URL
        return fake_response(BASE_URL, page)

    monkeypatch.setattr(detector, "fetch_public_url", mocked_fetch)

    response = make_client().post("/api/analyze", json={"url": BASE_URL})

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["success"] is True
    assert payload["deviation_detected"] is True
    assert any(f["type"] == "html_injection_sink" for f in payload["findings"])
    assert payload["sanitized"] is True
    assert "<script" not in payload["sanitized_html"].lower()
    assert "Visible content should remain." in payload["sanitized_html"]


def test_api_pipeline_fetches_and_reports_external_javascript(monkeypatch):
    script_url = "https://test.example/app.js"
    page = (
        '<!doctype html><html><body>'
        '<script src="/app.js"></script>'
        '<p>External script test</p>'
        '</body></html>'
    )
    script = "eval(userInput);"

    def mocked_fetch(url, **kwargs):
        if url == BASE_URL:
            return fake_response(BASE_URL, page)
        if url == script_url:
            return fake_response(script_url, script, "application/javascript")
        raise AssertionError(f"Unexpected fetch attempted: {url}")

    monkeypatch.setattr(detector, "fetch_public_url", mocked_fetch)

    response = make_client().post("/api/analyze", json={"url": BASE_URL})

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["success"] is True
    assert payload["deviation_detected"] is True
    assert payload["features"]["external_scripts"] == 1
    assert payload["features"]["external_scripts_analyzed"] == 1
    assert len(payload["external_script_analysis"]) == 1
    external = payload["external_script_analysis"][0]
    assert external["url"] == script_url
    assert external["parsed"] is True
    assert any(
        item["kind"] == "dynamic_code_or_document_write"
        for item in external["indicators"]
    )
    assert any(
        finding.get("source") == script_url
        and finding["type"] == "dynamic_code_or_document_write"
        for finding in payload["findings"]
    )


def test_api_pipeline_clean_page_returns_no_deviation(monkeypatch):
    page = (
        "<!doctype html><html><body>"
        "<h1>Ordinary content</h1><p>No scripts or active attributes.</p>"
        "</body></html>"
    )

    def mocked_fetch(url, **kwargs):
        return fake_response(BASE_URL, page)

    monkeypatch.setattr(detector, "fetch_public_url", mocked_fetch)

    response = make_client().post("/api/analyze", json={"url": BASE_URL})

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["success"] is True
    assert payload["deviation_detected"] is False
    assert payload["findings"] == []
    assert payload["sanitized"] is False
    assert payload["sanitized_html"] is None



def test_api_rejects_missing_url_without_fetching(monkeypatch):
    def unexpected_fetch(*args, **kwargs):
        raise AssertionError("Fetcher must not run for invalid input.")

    monkeypatch.setattr(detector, "fetch_public_url", unexpected_fetch)

    response = make_client().post("/api/analyze", json={})

    assert response.status_code == 400
    assert response.is_json
    assert response.get_json() is not None

