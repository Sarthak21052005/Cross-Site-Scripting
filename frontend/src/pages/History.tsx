import React, { useState, useEffect } from 'react';
import { History as HistoryIcon, ExternalLink, Trash2, AlertTriangle, CheckCircle } from 'lucide-react';

interface ScanHistoryItem {
  url: string;
  timestamp: string;
  isVulnerable: boolean;
}

const History = () => {
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  
  useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem('scanHistory') || '[]');
    setHistory(savedHistory);
  }, []);
  
  const clearHistory = () => {
    localStorage.setItem('scanHistory', '[]');
    setHistory([]);
  };
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };
  
  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-indigo-900 dark:text-indigo-300 mb-4">
          Scan History
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Review your previous XSS vulnerability scans
        </p>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transition-colors duration-300">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
            <HistoryIcon size={18} className="mr-2 text-indigo-600 dark:text-indigo-400" />
            Recent Scans
          </h2>
          {history.length > 0 && (
            <button
              onClick={clearHistory}
              className="text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 flex items-center"
            >
              <Trash2 size={14} className="mr-1" />
              Clear History
            </button>
          )}
        </div>
        
        {history.length === 0 ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">
            <p>No scan history available yet.</p>
            <p className="text-sm mt-2">Start scanning websites to build your history.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700 transition-colors duration-300">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    URL
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {history.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors duration-200">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-300">
                      <div className="max-w-xs truncate">{item.url}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                      {formatDate(item.timestamp)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        item.isVulnerable 
                          ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' 
                          : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                      }`}>
                        {item.isVulnerable ? (
                          <span className="flex items-center">
                            <AlertTriangle size={12} className="mr-1" />
                            Vulnerable
                          </span>
                        ) : (
                          <span className="flex items-center">
                            <CheckCircle size={12} className="mr-1" />
                            Safe
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                      <a 
                        href={item.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 inline-flex items-center"
                      >
                        <ExternalLink size={14} className="mr-1" />
                        Visit
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default History;