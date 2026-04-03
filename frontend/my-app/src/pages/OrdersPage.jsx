import React, { useEffect, useState } from 'react';
import API from '../api/axiosInstance';
import '../styles/Orders.css';

const OrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        API.get('/payments/my-orders')
            .then(res => setOrders(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="container">Loading your orders...</div>;

    return (
        <div className="container">
            <h1 style={{margin: '2rem 0'}}>My Purchase History</h1>
            {orders.length === 0 ? (
                <p>You haven't purchased any courses yet.</p>
            ) : (
                <div className="orders-grid">
                    {orders.map(order => (
                        <div key={order.id} className="order-card-pro">
                            <div className="order-info">
                                <strong>Order #{order.order_id}</strong>
                                <span>Date: {order.date}</span>
                            </div>
                            <div className="order-price">₹{order.amount}</div>
                            <div className="order-status-badge">PAID</div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default OrdersPage;