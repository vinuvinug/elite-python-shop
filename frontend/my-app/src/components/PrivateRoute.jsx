// src/components/PrivateRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children }) => {
    const { token } = useAuth();
    return token ? children : <Navigate to="/login" />;
};

// In App.jsx:
<Route path="/checkout" element={<PrivateRoute><CheckoutPage /></PrivateRoute>} />