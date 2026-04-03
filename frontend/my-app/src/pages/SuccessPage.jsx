import React from 'react';
import { Link } from 'react-router-dom'; // <--- THIS WAS MISSING
import '../styles/SuccessPage.css';

const SuccessPage = () => {
    return (
        <div className="container" style={{ textAlign: 'center', padding: '80px' }}>
            <div className="success-icon" style={{ fontSize: '4rem', color: 'green' }}>✅</div>
            <h1>Payment Successful!</h1>
            <p>Your order has been confirmed. Thank you for shopping with us.</p>
            
            <div style={{ marginTop: '30px' }}>
                <Link to="/" className="btn btn-primary">
                    Continue Shopping
                </Link>
                <Link to="/orders" style={{ marginLeft: '20px', color: '#2563eb' }}>
                    View My Orders
                </Link>
            </div>
        </div>
    );
};

export default SuccessPage;