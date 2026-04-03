import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Footer.css'; // Importing the specific styles we created

const Footer = () => {
    // Professional Tip: Use new Date().getFullYear() so the copyright date is always current
    const currentYear = new Date().getFullYear();

    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-content">
                    <div className="footer-brand">
                        <h3 className="footer-logo">PYTHON SHOP</h3>
                        <p className="footer-tagline">
                            Premium courses for modern full-stack developers.
                        </p>
                    </div>

                    <div className="footer-nav">
                        <div className="footer-column">
                            <h4>Shop</h4>
                            <Link to="/">All Courses</Link>
                            <Link to="/checkout">View Cart</Link>
                        </div>
                        <div className="footer-column">
                            <h4>Support</h4>
                            <Link to="/orders">My Orders</Link>
                            <a href="https://razorpay.com" target="_blank" rel="noopener noreferrer">
                                Payment Security
                            </a>
                        </div>
                        <div className="footer-column">
                            <h4>Admin</h4>
                            <Link to="/admin">Admin Panel</Link>
                        </div>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p className="footer-copy">
                        &copy; {currentYear} Python Mastery Shop. All rights reserved.
                    </p>
                    <p className="footer-tech-stack">
                        Built with <span>Flask</span> + <span>React</span> + <span>PostgreSQL</span>
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;