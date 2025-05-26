import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Scanner from './pages/Scanner';
import SourceCode from './pages/SourceCode';
import History from './pages/History';
import About from './pages/About';
import { ThemeProvider } from './contexts/ThemeContext';

function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Scanner />} />
          <Route path="source-code" element={<SourceCode />} />
          <Route path="history" element={<History />} />
          <Route path="about" element={<About />} />
        </Route>
      </Routes>
    </ThemeProvider>
  );
}

export default App;