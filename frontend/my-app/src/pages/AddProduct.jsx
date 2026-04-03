import React, { useState } from 'react';
import API from '../api/axiosInstance';

const AddProduct = () => {
    const [product, setProduct] = useState({ name: '', price: '', description: '', image: null });

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Professional way to send files
        const data = new FormData();
        data.append('name', product.name);
        data.append('price', product.price);
        data.append('description', product.description);
        data.append('image', product.image); // The file itself

        try {
            await API.post('/products/add', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert("Product Added!");
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="auth-card">
            <input type="text" placeholder="Name" onChange={e => setProduct({...product, name: e.target.value})} />
            <input type="number" placeholder="Price" onChange={e => setProduct({...product, price: e.target.value})} />
            <textarea placeholder="Description" onChange={e => setProduct({...product, description: e.target.value})} />
            
            <label>Product Image</label>
            <input type="file" onChange={e => setProduct({...product, image: e.target.files[0]})} />
            
            <button type="submit" className="btn btn-primary">Upload Product</button>
        </form>
    );
};