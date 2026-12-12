"""Passive form inventory.

The previous implementation submitted arbitrary values to every discovered form.
That behaviour is intentionally removed: automatic form submission can change
remote data or trigger unintended actions. Active testing should be opt-in and
performed only against a system the operator owns or is authorized to test.
"""
from bs4 import BeautifulSoup
from urllib.parse import urljoin


def inject_benign_features(url, html_content=None):
    if html_content is None:
        raise ValueError("Pass already-fetched HTML. This passive inventory does not submit forms.")
    soup = BeautifulSoup(html_content, "html.parser")
    inventory = []
    for index, form in enumerate(soup.find_all("form"), start=1):
        fields = []
        for field in form.find_all(["input", "textarea", "select", "button"]):
            fields.append({
                "tag": field.name,
                "name": field.get("name"),
                "type": field.get("type", "text"),
            })
        inventory.append({
            "form_index": index,
            "method": form.get("method", "get").lower(),
            "action": urljoin(url, form.get("action") or url),
            "fields": fields,
        })
    return {
        "forms_found": len(inventory),
        "forms": inventory,
        "active_submission_performed": False,
    }
