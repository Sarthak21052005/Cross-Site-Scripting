import React, { useState } from 'react';
import { Folder, FileText } from 'lucide-react';
import SyntaxHighlighter from '../components/SyntaxHighlighter';
import { sourceCodeFiles } from '../data/sourceCodeData';

const SourceCode = () => {
  const [selectedFile, setSelectedFile] = useState(sourceCodeFiles[0]);
  
  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-indigo-900 dark:text-indigo-300 mb-4">
          Source Code
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Explore the implementation of our XSS detection engine
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 transition-colors duration-300">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
              <Folder size={18} className="mr-2 text-indigo-600 dark:text-indigo-400" />
              Files
            </h2>
            <ul className="space-y-1">
              {sourceCodeFiles.map((file) => (
                <li key={file.id}>
                  <button
                    onClick={() => setSelectedFile(file)}
                    className={`w-full text-left px-3 py-2 rounded flex items-center text-sm ${
                      selectedFile.id === file.id
                        ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    } transition-colors`}
                  >
                    <FileText size={14} className="mr-2 flex-shrink-0" />
                    <span className="truncate">{file.filename}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        
        <div className="md:col-span-3">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transition-colors duration-300">
            <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <h3 className="font-medium text-gray-800 dark:text-white flex items-center">
                <FileText size={16} className="mr-2 text-indigo-600 dark:text-indigo-400" />
                {selectedFile.filename}
              </h3>
              <span className="text-xs px-2 py-1 rounded bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300">
                {selectedFile.language}
              </span>
            </div>
            <div className="p-4">
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                {selectedFile.description}
              </div>
              <SyntaxHighlighter 
                code={selectedFile.content} 
                language={selectedFile.language} 
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SourceCode;