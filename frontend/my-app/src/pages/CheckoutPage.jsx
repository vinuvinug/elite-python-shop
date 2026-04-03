import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../api/axiosInstance';
import '../styles/Checkout.css'; // Copy the checkout styles provided in earlier steps here

const CheckoutPage = () => {
    const { cart, removeFromCart, cartTotal, clearCart } = useCart();
    const { user, token } = useAuth();
    const navigate = useNavigate();
    
    // State to handle button loading during payment processing
    const [isProcessing, setIsProcessing] = useState(false);

    const handlePayment = async () => {
        // 1. Security Check: Ensure user is logged in
        if (!token) {
            alert("Security Check: Please login to complete your purchase.");
            navigate('/login');
            return;
        }

        setIsProcessing(true);

        try {
            // 2. Step 1: Create Order on Flask Backend
            // This hits @payments_bp.route('/api/payments/order')
            const { data: order } = await API.post('/payments/order', { 
                amount: cartTotal 
            });

            // 3. Step 2: Configure Razorpay Checkout Modal
            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID, // Loaded from .env
                amount: order.amount,
                currency: "INR",
                name: "Python Mastery Shop",
                description: `Payment for ${cart.length} items`,
                image: "https://your-logo-url.com/logo.png", // Optional
                order_id: order.id, // The ID returned from Flask
                
                // This handler runs AFTER the user pays in the popup
                handler: async (response) => {
                    try {
                        // 4. Step 3: Verify Payment Signature on Backend
                        // response contains: razorpay_order_id, razorpay_payment_id, razorpay_signature
                        const res = await API.post('/payments/verify', response);
                        
                        if (res.data.status === "success") {
                            clearCart(); // Remove items from local storage and state
                            navigate('/success'); // Redirect to success page
                        } else {
                            alert("Payment verification failed. Please contact support.");
                        }
                    } catch (err) {
                        console.error("Verification Error:", err);
                        alert("Error verifying payment with the server.");
                    }
                },
                prefill: {
                    name: user.name,
                    email: user.email,
                    contact: "9999999999" // Optional
                },
                theme: { color: "#2563eb" }, // Professional Blue
                modal: {
                    ondismiss: function() {
                        setIsProcessing(false); // Enable button if user closes modal
                    }
                }
            };

            // 5. Open the actual Razorpay Popup
            const rzp = new window.Razorpay(options);
            rzp.open();

        } catch (error) {
            console.error("Payment Initiation Error:", error);
            alert("Could not connect to payment gateway. Please try again.");
            setIsProcessing(false);
        }
    };

    // --- UI Logic: If Cart is Empty ---
    if (cart.length === 0) {
        return (
            <div className="container" style={{ textAlign: 'center', padding: '100px 20px' }}>
                <h1 style={{fontSize: '4rem'}}>🛒</h1>
                <h2>Your cart is empty</h2>
                <p style={{color: '#64748b', marginBottom: '2rem'}}>
                    Looks like you haven't added any courses to your cart yet.
                </p>
                <Link to="/" className="btn btn-primary">
                    Start Shopping
                </Link>
            </div>
        );
    }

    return (
        <div className="container">
            <header style={{ margin: '2rem 0' }}>
                <h1>Checkout</h1>
                <p style={{ color: '#64748b' }}>Complete your purchase safely and securely.</p>
            </header>
            
            <div className="checkout-layout">
                {/* --- Left Side: List of Items --- */}
                <div className="cart-items-list">
                    <h3 style={{marginBottom: '1rem', borderBottom: '1px solid #eee', paddingBottom: '10px'}}>
                        Your Items ({cart.length})
                    </h3>
                    {cart.map((item) => (
                        <div className="checkout-item" key={item.id}>
                            <img 
                                src={item.image_url || 'https://via.placeholder.com/100?text=Course'} 
                                alt={item.name} 
                            />
                            <div className="item-details">
                                <h3>{item.name}</h3>
                                <p className="item-price">₹{item.price}</p>
                            </div>
                            <button className="btn-remove" onClick={() => removeFromCart(item.id)}>
                                Remove
                            </button>
                        </div>
                    ))}
                    
                    <div style={{ marginTop: '20px' }}>
                        <Link to="/" style={{ color: '#2563eb', textDecoration: 'none', fontSize: '0.9rem' }}>
                            ← Add more items
                        </Link>
                    </div>
                </div>

                {/* --- Right Side: Sticky Order Summary --- */}
                <div className="order-summary">
                    <h3 style={{marginTop: 0}}>Order Summary</h3>
                    
                    <div className="summary-row">
                        <span>Subtotal</span>
                        <span>₹{cartTotal}</span>
                    </div>
                    <div className="summary-row">
                        <span>GST (Inclusive)</span>
                        <span>₹0.00</span>
                    </div>
                    <div className="summary-row">
                        <span>Shipping</span>
                        <span style={{color: '#10b981', fontWeight: 'bold'}}>FREE</span>
                    </div>
                    
                    <hr style={{border: 'none', borderTop: '1px solid #e2e8f0', margin: '1.5rem 0'}} />
                    
                    <div className="summary-row total">
                        <span>Total</span>
                        <span>₹{cartTotal}</span>
                    </div>
                    
                    <button 
                        className="btn btn-success btn-block" 
                        onClick={handlePayment}
                        disabled={isProcessing}
                        style={{ height: '50px', fontSize: '1.1rem', marginTop: '1.5rem' }}
                    >
                        {isProcessing ? "Processing..." : `Pay ₹${cartTotal} Now`}
                    </button>
                    
                    <div className="secure-badge">
                        <span>🔒 256-bit SSL Secure Payment</span>
                        <p style={{fontSize: '0.7rem', marginTop: '5px'}}>
                            By paying, you agree to our Terms of Service.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;