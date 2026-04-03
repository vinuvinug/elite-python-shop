import React, { useState } from 'react';
import API from '../api/axiosInstance';
import '../styles/Auth.css';

const AdminPage = () => {
    const [product, setProduct] = useState({ name: '', price: '', description: '', image: null });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Professional Way: Use FormData for Multi-part (Image + Text)
        const formData = new FormData();
        formData.append('name', product.name);
        formData.append('price', product.price);
        formData.append('description', product.description);
        formData.append('image', product.image); // The file object

        try {
            await API.post('/products/add', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert("Product added successfully to PostgreSQL!");
            setProduct({ name: '', price: '', description: '', image: null });
        } catch (err) {
            alert("Failed to add product. check console.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container auth-container">
            <div className="auth-card">
                <h2>Admin: Add Product</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Product Name</label>
                        <input type="text" required value={product.name} onChange={e => setProduct({...product, name: e.target.value})} />
                    </div>
                    <div className="form-group">
                        <label>Price (INR)</label>
                        <input type="number" required value={product.price} onChange={e => setProduct({...product, price: e.target.value})} />
                    </div>
                    <div className="form-group">
                        <label>Description</label>
                        <textarea required value={product.description} onChange={e => setProduct({...product, description: e.target.value})} style={{width:'100%', height:'80px', borderRadius:'8px', padding:'10px'}} />
                    </div>
                    <div className="form-group">
                        <label>Product Image</label>
                        <input type="file" accept="image/*" required onChange={e => setProduct({...product, image: e.target.files[0]})} />
                    </div>
                    <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                        {loading ? "Uploading..." : "Save Product"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminPage;