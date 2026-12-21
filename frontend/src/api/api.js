import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");
const API_BASE_URL = configuredApiUrl || (import.meta.env.DEV ? "http://127.0.0.1:8000" : "");
export const API_URL_MISSING = !API_BASE_URL;
export const API_URL_ERROR = "Backend URL is not configured. Set VITE_API_URL in Vercel and redeploy.";

export function getApiErrorMessage(error, fallback) {
  if (API_URL_MISSING) return API_URL_ERROR;
  if (error?.response?.data?.detail) return error.response.data.detail;
  if (!error?.response) {
    return "Could not reach the backend. Check its deployment URL and CORS configuration.";
  }
  return error.message || fallback;
}

export function getImageUrl(imageUrl) {
  if (!imageUrl) return null;
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
  return API_BASE_URL ? new URL(imageUrl, `${API_BASE_URL}/`).href : imageUrl;
}

const API = axios.create({
  baseURL: API_BASE_URL,
});

// Attach JWT token to every request if present
API.interceptors.request.use((config) => {
  if (API_URL_MISSING) {
    return Promise.reject(new Error(API_URL_ERROR));
  }

  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
