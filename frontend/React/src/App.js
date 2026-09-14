
import React, { useMemo, useState } from 'react';
import './App.css';

const API_BASE_URL = (
  process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000'
).replace(/\/$/, '');

function formatLabel(value) {
  return String(value)
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function displayValue(value) {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value)) return value.length ? value.join(', ') : 'None';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

// Determine dashboard status from actual findings.
function getFindingStatus(findings) {
  if (!findings.length) {
    return {
      label: 'No indicators found',
      className: 'status-clean',
      style: undefined,
    };
  }

  const severities = findings.map((finding) =>
    String(finding.severity || 'info').toLowerCase()
  );

  if (
    severities.some((severity) =>
      ['high', 'critical'].includes(severity)
    )
  ) {
    return {
      label: 'High-risk indicators found',
      className: 'status-high',
      style: {
        color: '#991b1b',
        backgroundColor: '#fef2f2',
        borderColor: '#fecaca',
      },
    };
  }

  if (severities.includes('medium')) {
    return {
      label: 'Suspicious indicators found',
      className: 'status-warning',
      style: undefined,
    };
  }

  return {
    label: 'Low-risk indicators found',
    className: 'status-low',
    style: {
      color: '#1d4ed8',
      backgroundColor: '#eff6ff',
      borderColor: '#bfdbfe',
    },
  };
}

function FindingCard({ finding, index }) {
  const severity = String(finding.severity || 'info').toLowerCase();

  return (
    <article
      className="finding-card"
      key={finding.id || `${finding.type || 'finding'}-${index}`}
    >
      <div className="finding-heading">
        <div>
          <span className={`severity severity-${severity}`}>
            {formatLabel(severity)}
          </span>
          <h3>
            {formatLabel(finding.type || finding.kind || 'Detection finding')}
          </h3>
        </div>
      </div>

      {finding.message && <p>{finding.message}</p>}
      {finding.description && <p>{finding.description}</p>}

      {(finding.source || finding.url) && (
        <p className="finding-source">
          <strong>Source:</strong> {finding.source || finding.url}
        </p>
      )}

      {(finding.evidence || finding.snippet) && (
        <pre className="evidence">
          {String(finding.evidence || finding.snippet)}
        </pre>
      )}

      {finding.recommendation && (
        <p className="recommendation">
          <strong>Recommendation:</strong> {finding.recommendation}
        </p>
      )}
    </article>
  );
}

function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const featureEntries = useMemo(
    () => Object.entries(result?.features || {}),
    [result]
  );

  const analyzeUrl = async (event) => {
    if (event) event.preventDefault();

    const submittedUrl = url.trim();

    if (!submittedUrl) {
      setError('Enter a URL to analyze.');
      setResult(null);
      return;
    }

    let parsed;

    try {
      parsed = new URL(submittedUrl);
    } catch {
      setError('Enter a valid URL, including http:// or https://.');
      setResult(null);
      return;
    }

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      setError('Only HTTP and HTTPS URLs are supported.');
      setResult(null);
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ url: submittedUrl }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.error ||
          data.message ||
          `Analysis request failed (HTTP ${response.status}).`
        );
      }

      if (data.success === false) {
        throw new Error(
          data.error ||
          data.message ||
          'The analysis service could not analyze this URL.'
        );
      }

      setResult(data);
    } catch (requestError) {
      setError(
        requestError.message ||
        'Unable to reach the analysis service. Check that the Flask backend is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  const findings = Array.isArray(result?.findings)
    ? result.findings
    : [];

  const findingStatus = getFindingStatus(findings);

  const externalScripts = Array.isArray(result?.external_script_analysis)
    ? result.external_script_analysis
    : [];

  return (
    <main className="app-shell">

      <header className="hero">
        <div className="brand-mark" aria-hidden="true">X</div>
        <p className="eyebrow">WEB APPLICATION SECURITY</p>

        <h1>Cross-Site Scripting Detector</h1>

        <p className="hero-copy">
          Analyze a web page for static indicators associated with
          potentially unsafe JavaScript and HTML behavior.
        </p>
      </header>

      <section
        className="analyzer-panel"
        aria-labelledby="analyzer-title"
      >
        <div className="section-heading">
          <div>
            <p className="eyebrow">NEW SCAN</p>
            <h2 id="analyzer-title">Analyze a target URL</h2>
          </div>

          <span className="api-status">
            <span className="status-dot" />
            API endpoint configured
          </span>
        </div>

        <form className="scan-form" onSubmit={analyzeUrl}>
          <label htmlFor="target-url">Website URL</label>

          <div className="input-row">
            <input
              id="target-url"
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://example.com"
              autoComplete="url"
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner" /> Analyzing
                </>
              ) : (
                'Analyze URL'
              )}
            </button>
          </div>

          <p className="helper-text">
            Only scan websites you own or have explicit permission to assess.
          </p>
        </form>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
      </section>

      {loading && (
        <section
          className="loading-panel"
          role="status"
          aria-live="polite"
        >
          <span className="spinner spinner-large" />

          <div>
            <strong>Analyzing page</strong>
            <p>
              Fetching content and inspecting available JavaScript indicators…
            </p>
          </div>
        </section>
      )}

      {result && (
        <section className="results" aria-live="polite">

          <div className="results-title">
            <div>
              <p className="eyebrow">SCAN REPORT</p>
              <h2>Analysis results</h2>
              <p className="scanned-url">{result.url || url}</p>
            </div>

            {/* Status is now based on finding severity */}
            <span
              className={`result-status ${findingStatus.className}`}
              style={findingStatus.style}
            >
              <span className="status-dot" />
              {findingStatus.label}
            </span>
          </div>

          <div className="metric-grid">

            <div className="metric-card">
              <span className="metric-label">Findings</span>
              <strong>{findings.length}</strong>
            </div>

            <div className="metric-card">
              <span className="metric-label">
                External scripts analyzed
              </span>
              <strong>
                {result.features?.external_scripts_analyzed ??
                  externalScripts.length}
              </strong>
            </div>

            <div className="metric-card">
              <span className="metric-label">HTTP status</span>
              <strong>{result.status_code ?? '—'}</strong>
            </div>

            <div className="metric-card">
              <span className="metric-label">Sanitization applied</span>
              <strong>{result.sanitized ? 'Yes' : 'No'}</strong>
            </div>

          </div>

          <section className="report-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">OBSERVED PAGE DATA</p>
                <h2>Extracted features</h2>
              </div>
            </div>

            {featureEntries.length ? (
              <div className="feature-grid">
                {featureEntries.map(([key, value]) => (
                  <div className="feature-item" key={key}>
                    <span>{formatLabel(key)}</span>
                    <strong>{displayValue(value)}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-state">
                The API did not return feature counts for this scan.
              </p>
            )}
          </section>

          <section className="report-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">DETECTION DETAILS</p>
                <h2>Findings</h2>
              </div>

              <span className="count-pill">
                {findings.length} total
              </span>
            </div>

            {findings.length ? (
              <div className="finding-list">
                {findings.map((finding, index) => (
                  <FindingCard
                    finding={finding}
                    index={index}
                    key={
                      finding.id ||
                      `${finding.type || 'finding'}-${index}`
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <strong>No findings were reported.</strong>
                <p>
                  This does not prove the page is free of XSS vulnerabilities.
                  This scanner reports the static indicators it can observe.
                </p>
              </div>
            )}
          </section>

          {externalScripts.length > 0 && (
            <section className="report-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">JAVASCRIPT INSPECTION</p>
                  <h2>External script analysis</h2>
                </div>
              </div>

              <div className="script-list">
                {externalScripts.map((script, index) => (
                  <article
                    className="script-card"
                    key={script.url || index}
                  >
                    <div className="script-topline">
                      <strong>
                        {script.url || `External script ${index + 1}`}
                      </strong>

                      <span className={script.parsed ? 'parse-ok' : 'parse-failed'}>
                        {script.parsed ? 'Parsed' : 'Not parsed'}
                      </span>
                    </div>

                    {script.error && <p>{script.error}</p>}

                    {Array.isArray(script.indicators) &&
                      script.indicators.length > 0 && (
                        <ul>
                          {script.indicators.map((indicator, itemIndex) => (
                            <li key={itemIndex}>
                              {formatLabel(
                                indicator.kind ||
                                indicator.type ||
                                'Indicator'
                              )}
                              {indicator.detail
                                ? ` — ${indicator.detail}`
                                : ''}
                            </li>
                          ))}
                        </ul>
                      )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {result.sanitized && result.sanitized_html && (
            <section className="report-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">DEFENSIVE OUTPUT</p>
                  <h2>Sanitized HTML preview</h2>
                </div>
              </div>

              <div className="alert alert-info">
                This is a defensive preview generated by the scanner,
                not a replacement for context-aware output encoding
                in the target application.
              </div>

              <iframe
                className="sanitized-preview"
                title="Sanitized HTML preview"
                sandbox=""
                srcDoc={result.sanitized_html}
              />

              <details className="html-details">
                <summary>View sanitized HTML source</summary>
                <pre className="evidence">
                  {result.sanitized_html}
                </pre>
              </details>
            </section>
          )}

          <p className="report-disclaimer">
            A detected indicator is not by itself proof of an exploitable
            XSS vulnerability. Likewise, no findings does not guarantee
            that a page is secure.
          </p>

        </section>
      )}

      <footer className="app-footer">
        XSS Detection Project · Static analysis and defensive inspection
      </footer>

    </main>
  );
}

export default App;
