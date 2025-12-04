// src/api.js
import axios from "axios";

export const BACKEND_URL = "http://10.152.193.134:4000";

const api = axios.create({
  baseURL: BACKEND_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Opcional: interceptor para manejar errores globales
api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error("ERROR API:", err.response?.data || err.message);
    throw err;
  }
);

export default api;
