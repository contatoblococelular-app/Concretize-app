"use client";

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CalculatorProvider } from './contexts/CalculatorContext';
import CalculatorPage from './pages/CalculatorPage';
import IndexPage from './pages/Index';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <Router>
      <Toaster />
      <CalculatorProvider>
        <Routes>
          <Route path="/" element={<IndexPage />} />
          <Route path="/calculator" element={<CalculatorPage />} />
          {/* Adicione outras rotas aqui */}
        </Routes>
      </CalculatorProvider>
    </Router>
  );
}

export default App;