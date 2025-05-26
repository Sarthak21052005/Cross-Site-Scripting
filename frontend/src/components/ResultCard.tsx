import React, { useState } from 'react';
import { CheckCircle, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { PayloadResult } from '../services/scannerService';
import SyntaxHighlighter from './SyntaxHighlighter';

interface ResultCardProps {
  result: PayloadResult;
}

const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const isVulnerable = result.status === 'vulnerable';
  
  return (
    <div className={`border rounded-lg overflow-hidden shadow-sm transition-all duration-300 ${
      isVulnerable 
        ? 'border-red-300 dark:border-red-700' 
        : 'border-green-300 dark:border-green-700'
    }`}>
      <div 
        className={`px-4 py-3 cursor-pointer flex justify-between items-center ${
          isVulnerable 
            ? 'bg-red-50 dark:bg-red-900/20' 
            : 'bg-green-50 dark:bg-green-900/20'
        }`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-2">
          {isVulnerable ? (
            <AlertTriangle size={20} className="text-red-500" />
          ) : (
            <CheckCircle size={20} className="text-green-500" />
          )}
          <h3 className="font-medium text-gray-800 dark:text-white">
            {result.payloadName || 'XSS Payload Test'}
          </h3>
        </div>
        <div className="flex items-center">
          <span className={`text-sm mr-2 font-medium ${
            isVulnerable ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
          }`}>
            {isVulnerable ? 'Vulnerable' : 'Protected'}
          </span>
          {isExpanded ? (
            <ChevronUp size={20} className="text-gray-500" />
          ) : (
            <ChevronDown size={20} className="text-gray-500" />
          )}
        </div>
      </div>
      
      {isExpanded && (
        <div className="p-4 bg-white dark:bg-gray-800 transition-colors duration-300">
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Payload</h4>
            <SyntaxHighlighter code={result.payload} language="html" />
          </div>
          
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Response</h4>
            <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-md overflow-x-auto text-sm font-mono text-gray-800 dark:text-gray-300">
              {result.responsePreview}
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Analysis</h4>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {result.analysis}
            </p>
          </div>
          
          {result.recommendations && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Recommendations</h4>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 text-sm space-y-1">
                {result.recommendations.map((rec, index) => (
                  <li key={index}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ResultCard;