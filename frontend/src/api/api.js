import axios from "axios";

// In production (Vercel) set VITE_API_URL to your backend URL e.g. https://your-api.onrender.com
// In development it falls back to localhost
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
});

// Attach JWT token to every request if present
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
