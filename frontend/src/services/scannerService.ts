export interface PayloadResult {
  payload: string;
  payloadName?: string;
  status: 'safe' | 'vulnerable';
  responsePreview: string;
  analysis: string;
  recommendations?: string[];
}

// Mock function to simulate scanning a URL for XSS vulnerabilities
export const scanUrl = async (url: string): Promise<PayloadResult[]> => {
  // In a real implementation, this would make an API call to the backend Python service
  
  // For demo purposes, we'll simulate a delay and return mock results
  return new Promise((resolve) => {
    setTimeout(() => {
      // Randomly determine if the site is vulnerable for demo purposes
      const isVulnerable = Math.random() > 0.5;
      
      const results: PayloadResult[] = [
        {
          payload: '<script>alert("XSS")</script>',
          payloadName: 'Basic Script Injection',
          status: isVulnerable ? 'vulnerable' : 'safe',
          responsePreview: isVulnerable 
            ? '... <script>alert("XSS")</script> ...' 
            : '... &lt;script&gt;alert("XSS")&lt;/script&gt; ...',
          analysis: isVulnerable 
            ? 'The website reflects the injected script without proper escaping, making it vulnerable to XSS attacks.'
            : 'The website properly escapes HTML special characters, preventing script execution.',
          recommendations: isVulnerable 
            ? [
                'Implement proper output encoding',
                'Use Content-Security-Policy headers',
                'Consider using a security framework like DOMPurify'
              ] 
            : undefined
        },
        {
          payload: '<img src="x" onerror="alert(\'XSS\')">',
          payloadName: 'Image Onerror Event',
          status: isVulnerable ? 'vulnerable' : 'safe',
          responsePreview: isVulnerable 
            ? '... <img src="x" onerror="alert(\'XSS\')"> ...' 
            : '... &lt;img src="x" onerror="alert(\'XSS\')"&gt; ...',
          analysis: isVulnerable 
            ? 'The website allows HTML image tags with JavaScript event handlers, creating an XSS vulnerability.'
            : 'The website properly escapes HTML tags, preventing the execution of event handlers.',
          recommendations: isVulnerable 
            ? [
                'Sanitize user input to remove HTML tags',
                'Implement a whitelist of allowed tags and attributes',
                'Use libraries like DOMPurify to sanitize HTML'
              ] 
            : undefined
        }
      ];
      
      resolve(results);
    }, 2000);
  });
};

// Mock function to test a custom payload
export const testPayload = async (url: string, payload: string): Promise<PayloadResult> => {
  // In a real implementation, this would make an API call to the backend Python service
  
  // For demo purposes, we'll simulate a delay and return mock results
  return new Promise((resolve) => {
    setTimeout(() => {
      // Randomly determine if the site is vulnerable for demo purposes
      const isVulnerable = Math.random() > 0.5;
      
      resolve({
        payload,
        status: isVulnerable ? 'vulnerable' : 'safe',
        responsePreview: isVulnerable 
          ? `... ${payload} ...` 
          : `... ${payload.replace(/</g, '&lt;').replace(/>/g, '&gt;')} ...`,
        analysis: isVulnerable 
          ? 'The website reflects the injected content without proper sanitization, making it vulnerable to XSS attacks.'
          : 'The website properly handles the injected content, preventing XSS attacks.',
        recommendations: isVulnerable 
          ? [
              'Implement proper input validation and output encoding',
              'Use Content-Security-Policy headers',
              'Consider using a framework that automatically escapes output'
            ] 
          : undefined
      });
    }, 1500);
  });
};