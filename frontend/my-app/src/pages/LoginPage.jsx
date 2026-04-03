import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axiosInstance';
import '../styles/Auth.css';

const LoginPage = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [serverError, setServerError] = useState('');
    
    const { login } = useAuth();
    const navigate = useNavigate();

    // 1. Validation Logic
    const validateForm = () => {
        let tempErrors = {};
        if (!formData.email) tempErrors.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(formData.email)) tempErrors.email = "Email is invalid";
        
        if (!formData.password) tempErrors.password = "Password is required";
        else if (formData.password.length < 6) tempErrors.password = "Password must be at least 6 characters";
        
        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    // 2. Handle Login Submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError('');
        
        if (!validateForm()) return;

        setIsLoading(true);
        try {
            const response = await API.post('/auth/login', formData);
            
            // Save to Context & LocalStorage
            login(response.data.user, response.data.token);
            
            // Redirect to Home or Checkout
            navigate('/');
        } catch (err) {
            setServerError(err.response?.data?.msg || "Login failed. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Login to Your Account</h2>
                <p>Welcome back! Please enter your details.</p>

                {serverError && <div className="error-banner">{serverError}</div>}

                <form onSubmit={handleSubmit} noValidate>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input 
                            type="email"
                            className={errors.email ? 'input-error' : ''}
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                            placeholder="name@company.com"
                        />
                        {errors.email && <span className="error-text">{errors.email}</span>}
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input 
                            type="password"
                            className={errors.password ? 'input-error' : ''}
                            value={formData.password}
                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                            placeholder="••••••••"
                        />
                        {errors.password && <span className="error-text">{errors.password}</span>}
                    </div>

                    <button type="submit" className="btn btn-primary btn-block" disabled={isLoading}>
                        {isLoading ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <p className="auth-footer">
                    Don't have an account? <Link to="/register">Create one</Link>
                </p>
            </div>
        </div>
    );
};

export default LoginPage;