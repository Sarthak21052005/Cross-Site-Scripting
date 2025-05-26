export const sourceCodeFiles = [
  {
    id: 'scanner',
    filename: 'scanner.py',
    language: 'python',
    description: 'This file contains the main scanning functionality that tests websites for XSS vulnerabilities by injecting benign features and analyzing responses.',
    content: `import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin
import random
import string
import json
from rule_generator import generate_rules  # Import the Rule Generator

# Function to create a random string token
def create_token(length=8):
    characters = string.ascii_letters + string.digits
    return ''.join(random.choices(characters, k=length))

# Example HTML and JavaScript snippets to inject as benign features
HTML_SNIPPETS = [
    "<b>test</b>", "<i>sample</i>", "<div>test</div>", "<span>safe</span>"
]

JS_SNIPPETS = [
    "console.log('benign')", "alert('safe')", "var test = 1;", "function harmless(){}"
]

def inject_benign_features(url):
    try:
        session = requests.Session()
        response = session.get(url)
        soup = BeautifulSoup(response.text, 'html.parser')

        forms = soup.find_all("form")
        print(f"\\nTotal forms found: {len(forms)}")

        injected_features = []  # List to store injected features for rule generation

        for index, form in enumerate(forms):
            print(f"\\nTesting form #{index + 1}")

            action = form.get("action")
            method = form.get("method", "get").lower()
            target_url = urljoin(url, action)
            inputs = form.find_all("input")

            form_data = {}
            tracking_tokens = []

            for field in inputs:
                name = field.get("name")
                field_type = field.get("type", "text")

                if name:
                    token = create_token()
                    html_feature = random.choice(HTML_SNIPPETS)
                    js_feature = random.choice(JS_SNIPPETS)

                    if field_type == "email":
                        value = f"user_{token}@mail.com"
                    elif field_type == "password":
                        value = f"Pass_{token}"
                    else:
                        value = f"{html_feature} // {js_feature} /*{token}*/"

                    form_data[name] = value
                    tracking_tokens.append(token)

                    # Collecting features to generate rules
                    injected_features.append({
                        'token': token,
                        'html_feature': html_feature,
                        'js_feature': js_feature,
                        'form_field': name,
                        'field_type': field_type
                    })

            print(f"Submitting data: {form_data}")

            if method == "post":
                result = session.post(target_url, data=form_data)
            else:
                result = session.get(target_url, params=form_data)

            reflected = [tok for tok in tracking_tokens if tok in result.text]

            if reflected:
                print(f"Reflection Detected. Tokens: {reflected}")
            else:
                print("No reflection found. Inputs appear to be filtered.")

        # Call Rule Generator to create rules based on injected features
        print("\\nGenerating rules based on injected features...")
        generate_rules(injected_features)  # This will call the function in rule_generator.py

    except Exception as err:
        print(f"An error occurred: {err}")

if __name__ == "__main__":
    target = input("Enter target URL: ")
    inject_benign_features(target)
`
  },
  {
    id: 'js_extractor',
    filename: 'js_extractor.py',
    language: 'python',
    description: 'This file extracts JavaScript code from web pages and analyzes its behavior types, including auto-executed scripts, event handlers, and JavaScript URLs.',
    content: `import requests
from bs4 import BeautifulSoup
import os
import urllib.parse

def is_event_handler(attr_name):
    return attr_name.startswith("on")

def extract_js_behavior_types(soup, base_url):
    auto_executed = []
    event_handlers = []
    js_links = []

    script_tags = soup.find_all('script')
    for idx, tag in enumerate(script_tags):
        if tag.get('src'):
            src = urllib.parse.urljoin(base_url, tag['src'])
            auto_executed.append((f"external_script_{idx+1}.js", src))
        elif tag.string:
            auto_executed.append((f"inline_script_{idx+1}.js", tag.string))

    # Event handlers like onclick, onmouseover etc.
    for tag in soup.find_all(True):  # True = all tags
        for attr, value in tag.attrs.items():
            if is_event_handler(attr):
                event_handlers.append((tag.name, attr, value))

    # JavaScript href links
    for link in soup.find_all('a', href=True):
        if link['href'].strip().lower().startswith("javascript:"):
            js_links.append(link['href'])

    return auto_executed, event_handlers, js_links

def extract_scripts_from_url(url):
    try:
        response = requests.get(url)
        soup = BeautifulSoup(response.text, 'html.parser')
        output_dir = "extracted_js"
        os.makedirs(output_dir, exist_ok=True)

        auto_scripts, event_scripts, js_hrefs = extract_js_behavior_types(soup, url)

        print(f"\\n Auto-executed Scripts Found: {len(auto_scripts)}")
        for name, content in auto_scripts:
            path = os.path.join(output_dir, name)
            if content.startswith("http"):
                try:
                    r = requests.get(content)
                    with open(path, "wb") as f:
                        f.write(r.content)
                except Exception as e:
                    print(f"Failed to fetch {content}: {e}")
            else:
                with open(path, "w", encoding="utf-8") as f:
                    f.write(content)
            print(f" Saved: {path}")

        print(f"\\n Event-handler Based Scripts Found: {len(event_scripts)}")
        for tag, event, js in event_scripts:
            print(f"  • <{tag}> has event '{event}' with JS: {js[:60]}...")

        print(f"\\n JavaScript URLs Found: {len(js_hrefs)}")
        for href in js_hrefs:
            print(f"  • {href}")

    except Exception as e:
        print(f" Error extracting scripts from {url}: {e}")

# Example usage
if __name__ == "__main__":
    url = input("🔗 Enter website URL: ")
    extract_scripts_from_url(url)
`
  },
  {
    id: 'rule_generator',
    filename: 'rule_generator.py',
    language: 'python',
    description: 'This file generates rule sets based on injected features to establish detection baselines for XSS vulnerabilities.',
    content: `import json

# Function to generate rules from injected features
def generate_rules(injected_features):
    try:
        # Create an empty list to store the generated rules
        rules = []

        # Iterate through the injected features and create rules
        for feature in injected_features:
            rule = {
                "form_field": feature['form_field'],
                "field_type": feature['field_type'],
                "html_feature": feature['html_feature'],
                "js_feature": feature['js_feature'],
                "token": feature['token']
            }
            rules.append(rule)

        # Write the generated rules to a JSON file
        rules_path = "rules.json"
        with open(rules_path, "w", encoding="utf-8") as f:
            json.dump(rules, f, indent=4)

        print(f"Rules generated and saved to: {rules_path}")

    except Exception as e:
        print(f"Error generating rules: {e}")

if __name__ == "__main__":
    # Example feature list for testing
    injected_features = [
        {
            "form_field": "username",
            "field_type": "text",
            "html_feature": "<b>example</b>",
            "js_feature": "console.log('safe');",
            "token": "abc123"
        },
        {
            "form_field": "password",
            "field_type": "password",
            "html_feature": "<i>demo</i>",
            "js_feature": "let a = 10;",
            "token": "xyz456"
        }
    ]
    generate_rules(injected_features)
`
  },
  {
    id: 'analysis',
    filename: 'analysis.py',
    language: 'python',
    description: 'This file contains functionality for detecting deviations from expected behavior and performing attack discovery.',
    content: `import json

def load_rules(rules_path="rules.json"):
    try:
        with open(rules_path, "r") as f:
            rules = json.load(f)
        return rules
    except FileNotFoundError:
        print(f"Error: {rules_path} not found.")
        return []

def detect_deviation(scanned_features, rules_path="rules.json"):
    rules = load_rules(rules_path)

    # Example of how you could detect deviations
    for feature_type, features in scanned_features.items():
        print(f"Checking for deviations in {feature_type}...")

        # Check if the feature type exists in rules
        if feature_type not in rules:
            print(f"Warning: No rules found for {feature_type}.")
            continue

        feature_rules = rules[feature_type]
        
        for feature in features:
            # Check if the feature is in the rules (e.g., matching against expected behavior)
            if feature not in feature_rules:
                print(f"Potential deviation detected: {feature} not in expected rules.")
            else:
                print(f"{feature} is within expected behavior.")

def perform_attack_discovery(scanned_features, rules_path="rules.json"):
    try:
        detect_deviation(scanned_features, rules_path)
    except Exception as e:
        print(f"Error in detecting deviations: {e}")
`
  },
  {
    id: 'parser',
    filename: 'parser.py',
    language: 'python',
    description: 'This file contains JavaScript parsing functionality to analyze code for potential XSS vulnerabilities.',
    content: `import execjs
import json

def lexical_analyzer(js_code):
    context = execjs.compile("""
        function tokenize(code) {
            return code.split(/[\\\\s;\\\\(\\\\)\\\\{\\\\}\\\\,\\\\.\\\\+\\\\-\\\\/\\\\=\\\\*\\\\%\\\\^\\\\<\\\\>\\\\[\\\\]]+/).filter(Boolean);
        }
    """)
    return context.call("tokenize", js_code)

def parse_js(js_code): 
    context = execjs.compile("""
        const esprima = require('esprima');
        function parseCode(code) {
            return JSON.stringify(esprima.parseScript(code, { loc: true }));
        }
    """)
    ast_json = context.call("parseCode", js_code)
    return json.loads(ast_json)

def generate_cfg(ast):
    cfg = {}
    body = ast.get("body", [])
    for i, node in enumerate(body):
        cfg[i] = {
            "statement_type": node.get("type"),
            "next": i + 1 if i + 1 < len(body) else None
        }
    return cfg
`
  }
];