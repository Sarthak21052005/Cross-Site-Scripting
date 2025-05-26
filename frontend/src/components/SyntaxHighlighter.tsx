import React from 'react';

interface SyntaxHighlighterProps {
  code: string;
  language: string;
}

const SyntaxHighlighter: React.FC<SyntaxHighlighterProps> = ({ code, language }) => {
  // Basic syntax highlighting for HTML/XML
  const highlightHTML = (code: string) => {
    return code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/("[^"]*")/g, '<span class="string">$1</span>')
      .replace(/(&lt;\/?[a-zA-Z0-9]+)/g, '<span class="tag">$1</span>')
      .replace(/(&lt;script.*&gt;)/g, '<span class="script-tag">$1</span>')
      .replace(/(&lt;\/script&gt;)/g, '<span class="script-tag">$1</span>')
      .replace(/(alert\([^)]*\))/g, '<span class="alert">$1</span>')
      .replace(/(javascript:)/g, '<span class="js-prefix">$1</span>')
      .replace(/(onerror|onload|onclick|onmouseover)/g, '<span class="event">$1</span>');
  };

  // Basic syntax highlighting for JavaScript
  const highlightJS = (code: string) => {
    return code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/("[^"]*")/g, '<span class="string">$1</span>')
      .replace(/('.*?')/g, '<span class="string">$1</span>')
      .replace(/\b(var|let|const|function|return|if|else|for|while)\b/g, '<span class="keyword">$1</span>')
      .replace(/(alert\([^)]*\))/g, '<span class="alert">$1</span>')
      .replace(/\b(document|window|console)\b/g, '<span class="object">$1</span>');
  };
  
  // Basic syntax highlighting for Python
  const highlightPython = (code: string) => {
    return code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/("[^"]*")/g, '<span class="string">$1</span>')
      .replace(/('.*?')/g, '<span class="string">$1</span>')
      .replace(/\b(def|class|import|from|as|return|if|elif|else|for|while|try|except|with)\b/g, '<span class="keyword">$1</span>')
      .replace(/\b(True|False|None)\b/g, '<span class="constant">$1</span>')
      .replace(/#.*/g, '<span class="comment">$&</span>');
  };

  let highlightedCode;
  
  switch (language) {
    case 'html':
    case 'xml':
      highlightedCode = highlightHTML(code);
      break;
    case 'javascript':
    case 'js':
      highlightedCode = highlightJS(code);
      break;
    case 'python':
    case 'py':
      highlightedCode = highlightPython(code);
      break;
    default:
      highlightedCode = code;
  }

  return (
    <div className="syntax-highlighter bg-gray-100 dark:bg-gray-700 p-3 rounded-md overflow-x-auto">
      <pre 
        className="text-sm font-mono text-gray-800 dark:text-gray-300"
        dangerouslySetInnerHTML={{ __html: highlightedCode }}
      />
      <style jsx>{`
        .syntax-highlighter .tag { color: #0c4a6e; }
        .syntax-highlighter .string { color: #b45309; }
        .syntax-highlighter .keyword { color: #4f46e5; }
        .syntax-highlighter .constant { color: #9333ea; }
        .syntax-highlighter .comment { color: #65a30d; }
        .syntax-highlighter .object { color: #0891b2; }
        .syntax-highlighter .script-tag { color: #e11d48; }
        .syntax-highlighter .alert { color: #e11d48; font-weight: bold; }
        .syntax-highlighter .event { color: #9333ea; }
        .syntax-highlighter .js-prefix { color: #e11d48; }
        
        :global(.dark) .syntax-highlighter .tag { color: #7dd3fc; }
        :global(.dark) .syntax-highlighter .string { color: #fcd34d; }
        :global(.dark) .syntax-highlighter .keyword { color: #a5b4fc; }
        :global(.dark) .syntax-highlighter .constant { color: #d8b4fe; }
        :global(.dark) .syntax-highlighter .comment { color: #a3e635; }
        :global(.dark) .syntax-highlighter .object { color: #67e8f9; }
        :global(.dark) .syntax-highlighter .script-tag { color: #fda4af; }
        :global(.dark) .syntax-highlighter .alert { color: #fda4af; font-weight: bold; }
        :global(.dark) .syntax-highlighter .event { color: #d8b4fe; }
        :global(.dark) .syntax-highlighter .js-prefix { color: #fda4af; }
      `}</style>
    </div>
  );
};

export default SyntaxHighlighter;