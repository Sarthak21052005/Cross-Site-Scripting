"""Write a versioned, non-executable observation baseline."""
import json
from pathlib import Path


def generate_rules(observations, rules_path="rules.json"):
    payload = {
        "schema_version": 1,
        "purpose": "observed_features_baseline",
        "rules": [
            {
                "form_field": item.get("form_field"),
                "field_type": item.get("field_type"),
                "observed_value": item.get("observed_value"),
                "source": item.get("source", "authorized_observation"),
            }
            for item in observations
        ],
        "warning": "An observation baseline is not proof that a feature is safe.",
    }
    path = Path(rules_path)
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return str(path)
