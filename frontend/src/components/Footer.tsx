import React from 'react';
import { Shield, Github, Twitter } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-indigo-900 dark:bg-gray-800 text-white py-6 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center mb-4 md:mb-0">
            <Shield className="text-indigo-300 mr-2" size={20} />
            <span className="text-lg font-semibold">XSS Detective</span>
          </div>
          
          <div className="text-sm text-gray-300 mb-4 md:mb-0">
            Cross Site Attack Detection Tool &copy; {new Date().getFullYear()}
          </div>
          
          <div className="flex space-x-4">
            <a href="#" className="text-gray-300 hover:text-white transition-colors">
              <Github size={20} />
            </a>
            <a href="#" className="text-gray-300 hover:text-white transition-colors">
              <Twitter size={20} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;