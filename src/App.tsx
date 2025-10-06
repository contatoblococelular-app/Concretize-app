import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { AuthProvider } from "./contexts/AuthContext";
import { CalculatorProvider } from "./contexts/CalculatorContext";
import { Toaster } from "sonner";
import PrivateRoute from "./components/PrivateRoute";
import Library from "./pages/Library";
import CustomMaterialsPage from "./pages/CustomMaterialsPage"; // Importar a página de Gerenciamento de Materiais
import CalculatorProjectPage from "./pages/CalculatorProjectPage"; // Importar a nova página da calculadora com abas

function App() {
  return (
    <Router>
      <AuthProvider>
        <CalculatorProvider>
          <Toaster richColors />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Index />
                </PrivateRoute>
              }
            />
            <Route
              path="/library"
              element={
                <PrivateRoute>
                  <Library />
                </PrivateRoute>
              }
            />
            <Route
              path="/custom-materials" // Rota para Gerenciamento de Materiais
              element={
                <PrivateRoute>
                  <CustomMaterialsPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/calculator-ii" // Nova rota para a Calculadora com abas
              element={
                <PrivateRoute>
                  <CalculatorProjectPage />
                </PrivateRoute>
              }
            />
          </Routes>
        </CalculatorProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;