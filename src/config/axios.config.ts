import axios, { type InternalAxiosRequestConfig } from "axios";
export const axiosInstance = axios.create({
    baseURL: "https://cosmatics-alpha.vercel.app/", 
    timeout: 10000, 
});
// 🔥 اضيفي الـ Token في كل request
axiosInstance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
});