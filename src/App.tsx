import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { AuthProvider } from "./contexts/AuthContext";
import { CalculatorProvider } from "./contexts/CalculatorContext";
import { Toaster } from "sonner";
import PrivateRoute from "./components/PrivateRoute";
import Library from "./pages/Library"; // Importar a nova página da Biblioteca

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
              path="/library" // Nova rota para a Biblioteca
              element={
                <PrivateRoute>
                  <Library />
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