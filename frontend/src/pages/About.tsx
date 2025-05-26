import React from 'react';
import { Shield, AlertTriangle, FileText, Code, Lightbulb } from 'lucide-react';

const About = () => {
  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-indigo-900 dark:text-indigo-300 mb-4">
          About XSS Detective
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Learn more about our Cross-Site Scripting (XSS) detection tool
        </p>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-8 transition-colors duration-300">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
          <Shield size={20} className="mr-2 text-indigo-600 dark:text-indigo-400" />
          What is XSS Detective?
        </h2>
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          XSS Detective is a powerful tool designed to help developers and security professionals identify Cross-Site Scripting (XSS) vulnerabilities in web applications. By analyzing how websites handle potentially malicious inputs, our tool can determine if a site is at risk of XSS attacks.
        </p>
        <p className="text-gray-700 dark:text-gray-300">
          Our goal is to make web security testing accessible and straightforward, providing clear results and actionable recommendations to improve your website's security posture.
        </p>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-8 transition-colors duration-300">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
          <AlertTriangle size={20} className="mr-2 text-indigo-600 dark:text-indigo-400" />
          Understanding XSS Vulnerabilities
        </h2>
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          Cross-Site Scripting (XSS) is a type of security vulnerability typically found in web applications. XSS attacks enable attackers to inject client-side scripts into web pages viewed by other users, potentially leading to:
        </p>
        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 mb-4 space-y-2">
          <li>Theft of sensitive data like cookies and session tokens</li>
          <li>Account hijacking and impersonation</li>
          <li>Defacement of websites</li>
          <li>Distribution of malware</li>
          <li>Redirection of users to malicious websites</li>
        </ul>
        <p className="text-gray-700 dark:text-gray-300">
          XSS attacks occur when an application includes untrusted data in a new web page without proper validation or escaping, or when it updates an existing page with user-supplied data using JavaScript that can execute arbitrary code.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors duration-300">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
            <Code size={20} className="mr-2 text-indigo-600 dark:text-indigo-400" />
            How It Works
          </h2>
          <ol className="list-decimal list-inside text-gray-700 dark:text-gray-300 space-y-3">
            <li>
              <span className="font-medium">URL Scanning:</span> Enter the URL of the website you want to test.
            </li>
            <li>
              <span className="font-medium">Payload Injection:</span> Our system injects carefully crafted test payloads into forms and inputs.
            </li>
            <li>
              <span className="font-medium">Response Analysis:</span> We analyze how the website handles these payloads.
            </li>
            <li>
              <span className="font-medium">Vulnerability Detection:</span> Our algorithm determines if the site is vulnerable based on how it processes and reflects the inputs.
            </li>
            <li>
              <span className="font-medium">Result Reporting:</span> Detailed reports explain findings and provide remediation advice.
            </li>
          </ol>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors duration-300">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
            <FileText size={20} className="mr-2 text-indigo-600 dark:text-indigo-400" />
            Best Practices
          </h2>
          <ul className="text-gray-700 dark:text-gray-300 space-y-3">
            <li className="flex">
              <span className="text-indigo-600 dark:text-indigo-400 mr-2">•</span>
              <span><span className="font-medium">Input Validation:</span> Always validate and sanitize user input on both client and server sides.</span>
            </li>
            <li className="flex">
              <span className="text-indigo-600 dark:text-indigo-400 mr-2">•</span>
              <span><span className="font-medium">Output Encoding:</span> Encode HTML output to prevent script execution.</span>
            </li>
            <li className="flex">
              <span className="text-indigo-600 dark:text-indigo-400 mr-2">•</span>
              <span><span className="font-medium">Content Security Policy:</span> Implement CSP headers to restrict script sources.</span>
            </li>
            <li className="flex">
              <span className="text-indigo-600 dark:text-indigo-400 mr-2">•</span>
              <span><span className="font-medium">Use Frameworks:</span> Leverage modern frameworks that automatically escape output.</span>
            </li>
            <li className="flex">
              <span className="text-indigo-600 dark:text-indigo-400 mr-2">•</span>
              <span><span className="font-medium">Regular Testing:</span> Conduct regular security assessments to identify vulnerabilities.</span>
            </li>
          </ul>
        </div>
      </div>
      
      <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg shadow-md p-6 transition-colors duration-300">
        <div className="flex items-start">
          <Lightbulb size={24} className="text-indigo-600 dark:text-indigo-400 mr-4 flex-shrink-0 mt-1" />
          <div>
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
              Educational Purpose
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              XSS Detective is primarily designed for educational purposes and security research. Always obtain proper authorization before testing websites that you don't own. Unauthorized security testing may violate laws and terms of service.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;