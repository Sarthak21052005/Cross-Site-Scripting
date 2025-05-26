import React, { useState } from 'react';
import { Shield, AlertTriangle, CheckCircle, Code, RefreshCw } from 'lucide-react';
import { scanUrl, PayloadResult } from '../services/scannerService';
import PayloadForm from '../components/PayloadForm';
import ResultCard from '../components/ResultCard';

const Scanner = () => {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<PayloadResult[]>([]);
  const [error, setError] = useState('');
  const [scannedUrl, setScannedUrl] = useState('');
  const [showResults, setShowResults] = useState(false);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!url) {
      setError('Please enter a URL to scan');
      return;
    }
    
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      setUrl('https://' + url);
    }
    
    setIsLoading(true);
    setError('');
    setShowResults(false);
    
    try {
      // Simulating API call to backend
      const scanResults = await scanUrl(url);
      setResults(scanResults);
      setScannedUrl(url);
      setShowResults(true);
      
      // Save to history
      const history = JSON.parse(localStorage.getItem('scanHistory') || '[]');
      const newScan = {
        url,
        timestamp: new Date().toISOString(),
        isVulnerable: scanResults.some(result => result.status === 'vulnerable'),
      };
      localStorage.setItem('scanHistory', JSON.stringify([newScan, ...history].slice(0, 10)));
      
    } catch (err) {
      setError('Failed to scan the URL. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const isVulnerable = results.some(result => result.status === 'vulnerable');
  
  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-indigo-900 dark:text-indigo-300 mb-4">
          Cross Site Attack Detection
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Check if a website is vulnerable to XSS attacks by analyzing how it handles injected payloads
        </p>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-8 transition-colors duration-300">
        <form onSubmit={handleScan} className="space-y-4">
          <div>
            <label htmlFor="url" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Website URL to scan
            </label>
            <div className="flex">
              <input
                type="text"
                id="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com"
                className="flex-grow px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-l-md 
                           focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 bg-indigo-600 text-white rounded-r-md hover:bg-indigo-700 
                           focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
                           disabled:opacity-50 transition-colors"
              >
                {isLoading ? (
                  <span className="flex items-center">
                    <RefreshCw size={18} className="animate-spin mr-2" />
                    Scanning...
                  </span>
                ) : (
                  <span className="flex items-center">
                    <Shield size={18} className="mr-2" />
                    Scan
                  </span>
                )}
              </button>
            </div>
            {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
          </div>
        </form>
      </div>
      
      {isLoading && (
        <div className="text-center py-8">
          <RefreshCw size={40} className="animate-spin mx-auto text-indigo-600 dark:text-indigo-400 mb-4" />
          <p className="text-gray-600 dark:text-gray-300">Scanning website for XSS vulnerabilities...</p>
        </div>
      )}
      
      {showResults && (
        <>
          <div className={`mb-8 p-6 rounded-lg shadow-md ${
            isVulnerable 
              ? 'bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500' 
              : 'bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500'
          } transition-colors duration-300`}>
            <div className="flex items-start">
              {isVulnerable ? (
                <AlertTriangle size={24} className="text-red-500 mr-3 flex-shrink-0" />
              ) : (
                <CheckCircle size={24} className="text-green-500 mr-3 flex-shrink-0" />
              )}
              <div>
                <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
                  {isVulnerable ? 'Vulnerability Detected!' : 'No Vulnerabilities Found'}
                </h2>
                <p className="text-gray-600 dark:text-gray-300">
                  {isVulnerable 
                    ? `The website at ${scannedUrl} appears to be vulnerable to Cross-Site Scripting (XSS) attacks.` 
                    : `The website at ${scannedUrl} appears to properly filter or escape potentially dangerous content.`}
                </p>
              </div>
            </div>
          </div>
          
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
              <Code size={20} className="mr-2" />
              Test with Custom Payloads
            </h2>
            <PayloadForm url={scannedUrl} onResult={(result) => setResults([...results, result])} />
          </div>
          
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">Test Results</h2>
            {results.map((result, index) => (
              <ResultCard key={index} result={result} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Scanner;