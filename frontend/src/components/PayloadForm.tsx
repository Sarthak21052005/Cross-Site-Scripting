import React, { useState } from 'react';
import { Send, RefreshCw } from 'lucide-react';
import { testPayload } from '../services/scannerService';

interface PayloadFormProps {
  url: string;
  onResult: (result: any) => void;
}

const PayloadForm: React.FC<PayloadFormProps> = ({ url, onResult }) => {
  const [payload, setPayload] = useState('<script>alert("XSS")</script>');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const commonPayloads = [
    { label: 'Basic Alert', value: '<script>alert("XSS")</script>' },
    { label: 'Image Onerror', value: '<img src="x" onerror="alert(\'XSS\')">' },
    { label: 'JavaScript URL', value: 'javascript:alert("XSS")' },
    { label: 'Event Handler', value: '<div onmouseover="alert(\'XSS\')">Hover me</div>' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payload.trim()) {
      setError('Please enter a payload');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await testPayload(url, payload);
      onResult(result);
    } catch (err) {
      setError('Failed to test payload. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors duration-300">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="payload" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            XSS Payload
          </label>
          <textarea
            id="payload"
            value={payload}
            onChange={(e) => setPayload(e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
                       focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
            placeholder="Enter your XSS payload..."
          />
          {error && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Common Payloads:</p>
          <div className="flex flex-wrap gap-2">
            {commonPayloads.map((item, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setPayload(item.value)}
                className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 
                         rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 
                     focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
                     disabled:opacity-50 transition-colors"
          >
            {isLoading ? (
              <span className="flex items-center">
                <RefreshCw size={18} className="animate-spin mr-2" />
                Testing...
              </span>
            ) : (
              <span className="flex items-center">
                <Send size={18} className="mr-2" />
                Test Payload
              </span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PayloadForm;