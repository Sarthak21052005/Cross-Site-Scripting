from detection_phase.feature_extractor import analyze_javascript, extract_js_features_from_response


def test_get_element_by_id_innerhtml_assignment_is_detected():
    source = 'document.getElementById("output").innerHTML = untrustedValue;'
    result = analyze_javascript(source)

    assert result["parsed"] is True
    assert result["error"] is None
    assert any(
        item["kind"] == "html_injection_sink"
        and item["detail"] == "Assignment to innerHTML"
        for item in result["indicators"]
    )


def test_get_element_by_id_outerhtml_assignment_is_detected():
    source = 'document.querySelector("#output").outerHTML = untrustedValue;'
    result = analyze_javascript(source)

    assert result["parsed"] is True
    assert any(item["kind"] == "html_injection_sink" for item in result["indicators"])


def test_insert_adjacent_html_call_is_detected():
    source = 'document.getElementById("output").insertAdjacentHTML("beforeend", untrustedValue);'
    result = analyze_javascript(source)

    assert result["parsed"] is True
    assert any(
        item["kind"] == "html_injection_sink"
        and "insertAdjacentHTML" in item["detail"]
        for item in result["indicators"]
    )


def test_actual_lab_page_script_is_detected():
    html = """
    <script>
      document.getElementById("render").addEventListener("click", function () {
        const untrustedValue = document.getElementById("userInput").value;
        document.getElementById("output").innerHTML = untrustedValue;
      });
    </script>
    """
    result = extract_js_features_from_response(html)

    assert result["features"]["inline_scripts"] == 1
    assert result["features"]["suspicious_js_indicators"] >= 1
    assert any(item["type"] == "html_injection_sink" for item in result["findings"])
