import axios, { type InternalAxiosRequestConfig } from "axios";
export const axiosInstance = axios.create({
    baseURL: "https://201c5f36d312.ngrok-free.app/", 
    timeout: 10000, 
});
// 🔥 اضيفي الـ Token في كل request
axiosInstance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  // Add ngrok header to skip browser warning
  config.headers["ngrok-skip-browser-warning"] = "true";
  
  return config;
});