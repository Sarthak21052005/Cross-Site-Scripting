import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Shield, Code, History, Info, Menu, X, Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  
  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  
  const navItems = [
    { to: "/", label: "Scanner", icon: <Shield size={20} /> },
    { to: "/source-code", label: "Source Code", icon: <Code size={20} /> },
    { to: "/history", label: "History", icon: <History size={20} /> },
    { to: "/about", label: "About", icon: <Info size={20} /> },
  ];

  return (
    <nav className="bg-indigo-900 dark:bg-gray-800 text-white shadow-md transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <Shield className="text-indigo-300" size={28} />
            <span className="text-xl font-semibold">XSS Detective</span>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-6">
            {navItems.map((item) => (
              <NavLink 
                key={item.to} 
                to={item.to}
                className={({ isActive }) => 
                  `flex items-center space-x-1 hover:text-indigo-300 transition-colors ${
                    isActive ? 'text-indigo-300 font-medium' : 'text-gray-100'
                  }`
                }
                end
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
          
          <div className="hidden md:flex items-center">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-indigo-800 dark:hover:bg-gray-700 transition-colors"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
          
          {/* Mobile Navigation Button */}
          <div className="md:hidden flex items-center space-x-3">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-indigo-800 dark:hover:bg-gray-700 transition-colors"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
              onClick={toggleMenu}
              className="p-2 rounded-md hover:bg-indigo-800 dark:hover:bg-gray-700 transition-colors"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-indigo-800 dark:border-gray-700">
            <div className="flex flex-col space-y-3">
              {navItems.map((item) => (
                <NavLink 
                  key={item.to} 
                  to={item.to}
                  className={({ isActive }) => 
                    `flex items-center space-x-2 px-4 py-2 rounded hover:bg-indigo-800 dark:hover:bg-gray-700 transition-colors ${
                      isActive ? 'bg-indigo-800 dark:bg-gray-700 text-white' : 'text-gray-100'
                    }`
                  }
                  onClick={() => setIsMenuOpen(false)}
                  end
                >
                  {item.icon}
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;