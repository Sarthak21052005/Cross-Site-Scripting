from detection_phase.feature_extractor import (
    analyze_javascript,
    extract_js_features_from_response,
)
from detection_phase.sanitizer_and_alert import sanitizehtmlresponse


def test_01_normal_html_has_no_findings():
    html = """
    <!doctype html>
    <html><head><title>Normal page</title></head>
    <body><h1>Hello</h1><p>Welcome</p></body></html>
    """
    result = extract_js_features_from_response(html)
    assert result["features"]["inline_scripts"] == 0
    assert result["features"]["event_handlers"] == 0
    assert result["features"]["javascript_urls"] == 0
    assert result["findings"] == []


def test_02_event_handler_is_reported():
    html = '<button onclick="doSomething()">Click</button>'
    result = extract_js_features_from_response(html)
    assert result["features"]["event_handlers"] == 1
    assert any(item["type"] == "inline_event_handler" for item in result["findings"])


def test_03_javascript_url_is_reported():
    html = '<a href="javascript:doSomething()">Open</a>'
    result = extract_js_features_from_response(html)
    assert result["features"]["javascript_urls"] == 1
    assert any(item["type"] == "javascript_url" for item in result["findings"])


def test_04_innerhtml_assignment_is_reported_by_esprima():
    result = analyze_javascript("target.innerHTML = userInput;")
    assert result["parsed"] is True
    assert any(item["kind"] == "html_injection_sink" for item in result["indicators"])


def test_05_eval_call_is_reported_by_esprima():
    result = analyze_javascript("eval(userInput);")
    assert result["parsed"] is True
    assert any(item["kind"] == "dynamic_code_or_document_write" for item in result["indicators"])


def test_06_encoded_markup_marker_is_reported():
    html = '<p>Encoded value: &lt;script&gt;</p>'
    result = extract_js_features_from_response(html)
    assert result["features"]["encoded_marker_types"] >= 1
    assert any(item["type"] == "encoded_markup_marker" for item in result["findings"])


def test_07_sanitizer_removes_active_markup():
    html = (
        '<script>run()</script>'
        '<img src="javascript:run()" onerror="run()">'
        '<p>Keep this text</p>'
    )
    result = sanitizehtmlresponse(html)
    cleaned = result["html"].lower()
    assert "<script" not in cleaned
    assert "javascript:" not in cleaned
    assert "onerror" not in cleaned
    assert "Keep this text" in result["html"]
    assert result["changed"] is True
    assert len(result["removed"]) >= 3
