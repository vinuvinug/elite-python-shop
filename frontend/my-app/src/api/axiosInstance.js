import axios from 'axios';



const API = axios.create({
    baseURL: 'http://127.0.0.1:5000/api'
});

// THIS IS THE CRITICAL PART
API.interceptors.request.use((config) => {
    // 1. Get the token from LocalStorage
    const token = localStorage.getItem('token');

    // 2. If token exists, add it to the 'Authorization' header
    if (token) {
        // Flask-JWT-Extended expects the format: Bearer <token>
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export default API;

