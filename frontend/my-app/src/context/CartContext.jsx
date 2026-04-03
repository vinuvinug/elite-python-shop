import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext'; // FIX 1: Import Auth Context
import API from '../api/axiosInstance';  // FIX 2: Import API instance

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    // FIX 3: You must define token here!
    const { token } = useAuth();

    // Initialize from LocalStorage (for guests)
    const [cart, setCart] = useState(() => {
        const savedCart = localStorage.getItem('cart');
        return savedCart ? JSON.parse(savedCart) : [];
    });

    // FIX 4: Save to LocalStorage whenever the cart changes (Very Important)
    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cart));
    }, [cart]);

    // SYNC WITH DATABASE: When user logs in, fetch their cart
    useEffect(() => {
        const syncCart = async () => {
            if (token) {
                try {
                    const response = await API.get('/cart');
                    setCart(response.data); // Overwrite local cart with database cart
                } catch (err) {
                    console.error("Error syncing cart with DB:", err);
                }
            } else {
                // PROFESSIONAL FIX: If user logs out, clear the state
                // This prevents a new user from seeing the old user's items
                setCart([]);
            }
        };
        syncCart();
    }, [token]);


    // ADD TO CART: Save to DB if logged in
    const addToCart = async (product) => {
        // Prevent duplicates
        const exists = cart.find(item => item.id === product.id);
        if (exists) {
            alert("Item already in cart!");
            return;
        }

        setCart((prev) => [...prev, product]); // Update UI immediately

        if (token) {
            try {
                // Also save to PostgreSQL so it's there next time they login
                await API.post('/cart', { product_id: product.id });
            } catch (err) {
                console.error("Failed to save cart item to DB");
            }
        }
    };



    const clearCart = async () => {
        setCart([]); // Clear UI
        localStorage.removeItem('cart'); // Clear LocalStorage

        if (token) {
            try {
                await API.delete('/cart/clear'); // Clear PostgreSQL
            } catch (err) {
                console.error("Failed to clear Database cart");
            }
        }
    };

    const removeFromCart = async (productId) => {
        // 1. Update UI immediately (Snappy UX)
        setCart((prevCart) => prevCart.filter(item => item.id !== productId));

        // 2. If logged in, tell PostgreSQL to delete it too
        if (token) {
            try {
                // Call the new DELETE route
                await API.delete(`/cart/${productId}`);
                console.log("Item removed from PostgreSQL");
            } catch (err) {
                console.error("Failed to remove item from Database:", err);
                // Optional: If DB delete fails, you could add the item back to the UI
            }
        }
    };
    const cartTotal = cart.reduce((total, item) => total + item.price, 0);

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, cartTotal, clearCart }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error("useCart must be used within a CartProvider");
    }
    return context;
};