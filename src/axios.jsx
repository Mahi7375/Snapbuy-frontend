import axios from "axios";
import { toast } from "react-toastify";
import { clearStoredSession, getStoredToken } from "./auth/session";

const API = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
});

API.interceptors.request.use((config) => {
  const token = getStoredToken();
  const method = (config.method || "get").toUpperCase();
  const url = config.url || "";
  const isPublicAuthRoute = url === "/api/auth/login" || url === "/api/auth/register";
  const isPublicProductRead = method === "GET" && (
    url === "/api/products" || url.startsWith("/api/product/")
  );
  if (token && !isPublicAuthRoute && !isPublicProductRead) {
    config.headers.Authorization = `Bearer ${token}`;
    config.authTokenAttached = true;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const { config, response } = error;
    if (response?.status === 401 && config?.authTokenAttached && !config.skipAuthHandling) {
      const hadSession = Boolean(getStoredToken());
      clearStoredSession();
      if (hadSession) window.dispatchEvent(new Event("snapbuy:session-expired"));
    } else if (response?.status === 403) {
      window.dispatchEvent(new Event("snapbuy:access-denied"));
      toast.error("Access denied. Your account cannot perform this action.");
    }
    return Promise.reject(error);
  }
);

export default API;
