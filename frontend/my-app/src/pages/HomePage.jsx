import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axiosInstance'; 
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import '../styles/HomePage.css'; // Ensure this points to your Elite CSS

const HomePage = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const { addToCart } = useCart();
    const { user } = useAuth();

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                // Fetching from your Flask PostgreSQL backend
                const response = await API.get('/products');
                setProducts(response.data);
            } catch (err) {
                console.error("API Error:", err);
                setError("Our collection is temporarily unavailable. Please try again shortly.");
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    // 1. ELITE LOADING STATE
    if (loading) {
        return (
            <div className="container" style={{ textAlign: 'center', padding: '10rem 0' }}>
                <div className="loader"></div>
                <p style={{ letterSpacing: '3px', textTransform: 'uppercase', fontSize: '0.7rem', marginTop: '20px' }}>
                    Curating Collection...
                </p>
            </div>
        );
    }

    // 2. ELITE ERROR STATE
    if (error) {
        return (
            <div className="container" style={{ textAlign: 'center', padding: '10rem 0' }}>
                <h2 style={{ fontWeight: '300' }}>{error}</h2>
                <button onClick={() => window.location.reload()} className="btn btn-primary" style={{marginTop: '20px'}}>
                    Reconnect
                </button>
            </div>
        );
    }

    return (
        <div className="homepage-wrapper">
            {/* 3. ELITE HERO SECTION */}
            <section className="hero-section">
                <div className="container">
                    <span className="hero-subtitle">
                        {user ? `WELCOME BACK, ${user.name.toUpperCase()}` : "EXCLUSIVELY CURATED"}
                    </span>
                    <h1 className="hero-title">The Python <br/> Collection.</h1>
                    <p className="hero-description">
                        Premium engineering courses designed for those who demand the finest 
                        full-stack education. Master Flask, React, and PostgreSQL with elegance.
                    </p>
                    {!user && (
                        <Link to="/register" className="btn btn-primary" style={{ marginTop: '2rem' }}>
                            Join the Elite
                        </Link>
                    )}
                </div>
            </section>

            {/* 4. PRODUCT GRID */}
            <div className="container">
                <div className="grid-header">
                    <h2>Available Chapters</h2>
                    <div className="grid-line"></div>
                </div>

                {products.length === 0 ? (
                    <div className="empty-state">
                        <p>Our vault is currently empty. Check back for new releases.</p>
                        {user?.is_admin && <Link to="/admin" className="btn btn-success">Add New Product</Link>}
                    </div>
                ) : (
                    <div className="product-grid">
                        {products.map((product) => (
                            <div className="product-card" key={product.id}>
                                <div className="product-image-wrapper">
                                    <img 
                                        src={product.image_url || 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?q=80&w=1000'} 
                                        alt={product.name} 
                                        className="product-image"
                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/400x500?text=Premium+Access'; }}
                                    />
                                    {/* Overlay for hover effects */}
                                    <div className="product-overlay">
                                        <div className="product-actions">
                                            <Link to={`/product/${product.id}`} className="btn-discover">
                                                Discover
                                            </Link>
                                            <button 
                                                className="btn-acquire" 
                                                onClick={() => addToCart(product)}
                                            >
                                                Add to Cart
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="product-content">
                                    <h3 className="product-title">{product.name}</h3>
                                    <p className="price-tag">₹{product.price}</p>
                                    <div className="product-meta">
                                        {product.description ? product.description.substring(0, 40) + "..." : "Mastery Module"}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default HomePage;