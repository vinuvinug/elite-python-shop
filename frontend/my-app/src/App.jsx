import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// 1. Import Context Providers (Very Important!)
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext'; // Import it
import './styles/index.css'; // Global styles for body, container, buttons

// 2. Import Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// 3. Import Pages (Check the spelling and paths!)
import HomePage from './pages/HomePage';
import ProductDetail from './pages/ProductDetail';
import SuccessPage from './pages/SuccessPage';
import LoginPage from './pages/LoginPage';      // Added this
import RegisterPage from './pages/RegisterPage';  // Added this
import AdminPage from './pages/AdminPage';
import CheckoutPage from './pages/CheckoutPage'; // <--- MUST BE IMPORTED
import "./styles/index.css"


function App() {
  return (
    // Wrap the entire app in AuthProvider so Login works everywhere
    <AuthProvider>
      <CartProvider> {/* <--- WRAP IT HERE */}
        <Router>
          <div className="app-wrapper">
            <Navbar />

            <main className="container">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/success" element={<SuccessPage />} />

                {/* Auth Routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/admin" element={<AdminPage />} />
                 <Route path="/checkout" element={<CheckoutPage />} />
              </Routes>
            </main>

            
          </div>
          <Footer />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;