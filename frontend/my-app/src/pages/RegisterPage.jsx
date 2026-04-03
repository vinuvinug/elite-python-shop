import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axiosInstance';
import '../styles/Auth.css';

const RegisterPage = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [serverError, setServerError] = useState('');
    
    const { login } = useAuth();
    const navigate = useNavigate();

    // 1. Validation Logic
    const validateForm = () => {
        let tempErrors = {};
        if (!formData.name.trim()) tempErrors.name = "Full name is required";
        
        if (!formData.email) tempErrors.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(formData.email)) tempErrors.email = "Email is invalid";
        
        if (!formData.password) tempErrors.password = "Password is required";
        else if (formData.password.length < 6) tempErrors.password = "Must be at least 6 characters";
        
        if (formData.password !== formData.confirmPassword) {
            tempErrors.confirmPassword = "Passwords do not match";
        }
        
        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    // 2. Handle Registration
    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError('');
        
        if (!validateForm()) return;

        setIsLoading(true);
        try {
            // Step 1: Create Account
            await API.post('/auth/register', {
                name: formData.name,
                email: formData.email,
                password: formData.password
            });
            
            // Step 2: Auto-login after successful registration
            const loginRes = await API.post('/auth/login', {
                email: formData.email,
                password: formData.password
            });
            
            login(loginRes.data.user, loginRes.data.token);
            navigate('/'); // Redirect to home
            
        } catch (err) {
            setServerError(err.response?.data?.msg || "Registration failed. Try a different email.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Create Account</h2>
                <p>Join us to start shopping our premium courses.</p>

                {serverError && <div className="error-banner">{serverError}</div>}

                <form onSubmit={handleSubmit} noValidate>
                    <div className="form-group">
                        <label>Full Name</label>
                        <input 
                            type="text"
                            className={errors.name ? 'input-error' : ''}
                            placeholder="John Doe"
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                        />
                        {errors.name && <span className="error-text">{errors.name}</span>}
                    </div>

                    <div className="form-group">
                        <label>Email Address</label>
                        <input 
                            type="email"
                            className={errors.email ? 'input-error' : ''}
                            placeholder="john@example.com"
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                        />
                        {errors.email && <span className="error-text">{errors.email}</span>}
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input 
                            type="password"
                            className={errors.password ? 'input-error' : ''}
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                        />
                        {errors.password && <span className="error-text">{errors.password}</span>}
                    </div>

                    <div className="form-group">
                        <label>Confirm Password</label>
                        <input 
                            type="password"
                            className={errors.confirmPassword ? 'input-error' : ''}
                            placeholder="••••••••"
                            value={formData.confirmPassword}
                            onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                        />
                        {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
                    </div>

                    <button type="submit" className="btn btn-primary btn-block" disabled={isLoading}>
                        {isLoading ? "Creating Account..." : "Register Now"}
                    </button>
                </form>

                <p className="auth-footer">
                    Already have an account? <Link to="/login">Login here</Link>
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;