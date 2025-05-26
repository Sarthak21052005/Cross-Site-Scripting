import { useState } from "react";

function Scanner() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:5000/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Server error");
      }

      const data = await res.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">XSS Scanner</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Enter URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded"
          required
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {loading ? "Scanning..." : "Scan"}
        </button>
      </form>

      {error && <p className="mt-4 text-red-600">{error}</p>}

      {result && (
        <div className="mt-6 bg-gray-100 p-4 rounded">
          <h2 className="text-xl font-semibold">Scan Result</h2>
          <p><strong>Deviation Detected:</strong> {result.deviation_detected ? "Yes" : "No"}</p>
          <p><strong>Sanitized:</strong> {result.sanitized ? "Yes" : "No"}</p>

          <h3 className="mt-4 font-semibold">Extracted Features</h3>
          <pre className="bg-white p-3 rounded text-sm">
            {JSON.stringify(result.features, null, 2)}
          </pre>

          {result.sanitized_html && (
            <>
              <h3 className="mt-4 font-semibold">Sanitized HTML</h3>
              <pre className="bg-white p-3 rounded text-sm overflow-x-auto max-h-64">
                {result.sanitized_html}
              </pre>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default Scanner;
