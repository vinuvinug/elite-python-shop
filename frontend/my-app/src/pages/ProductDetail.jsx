import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axiosInstance';
import '../styles/ProductDetail.css';

const ProductDetail = () => {
    const { id } = useParams(); // Get ID from URL (/product/1)
    const [product, setProduct] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        // Fetch specific product from backend
        API.get('/products').then(res => {
            const found = res.data.find(p => p.id === parseInt(id));
            setProduct(found);
        });
    }, [id]);

    const handlePayment = async () => {
        try {
            const { data: order } = await API.post('/payments/order', { amount: product.price });

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: order.amount,
                currency: "INR",
                name: "Python Shop",
                description: product.name,
                order_id: order.id,
                handler: async (response) => {
                    const res = await API.post('/payments/verify', response);
                    if (res.data.status === "success") navigate('/success');
                },
                prefill: { email: "user@example.com" },
                theme: { color: "#2563eb" }
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (err) {
            alert("Payment failed to start. Check console.");
        }
    };

    if (!product) return <div className="container">Loading...</div>;

    return (
        <div className="container">
            <div className="product-detail-container">
                <div className="product-info">
                    <h1>{product.name}</h1>
                    <p>{product.description}</p>
                    <div className="price">₹{product.price}</div>
                    <button className="btn btn-success" onClick={handlePayment}>
                        Buy Now
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;