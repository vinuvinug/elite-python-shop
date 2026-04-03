import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import '../styles/Navbar.css';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { cart, clearCart } = useCart();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();      
        clearCart();   
        navigate('/login'); 
    };

    return (
        <nav className="navbar">
            <Link to="/" className="logo">PYTHON SHOP</Link>

            <div className="nav-links">
                <Link to="/">Home</Link>

                <Link to="/checkout" className="cart-link">
                    Cart
                    {cart.length > 0 && <span className="cart-badge">{cart.length}</span>}
                </Link>

                {/* --- PROFESSIONAL MERGED LOGIC --- */}
                {user ? (
                    // This block shows ONLY when the user is logged in
                    <>
                        <Link to="/orders">My Orders</Link>
                        
                        {/* Only show Admin Panel if user has admin rights */}
                        {user.is_admin && (
                            <Link to="/admin" style={{ color: '#fbbf24', fontWeight: 'bold' }}>
                                Admin Panel
                            </Link>
                        )}
                        
                        <span className="user-welcome">Hi, {user.name}</span>
                        <button onClick={handleLogout} className="btn-logout">Logout</button>
                    </>
                ) : (
                    // This block shows ONLY when the user is NOT logged in
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register" className="btn-nav-register">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;