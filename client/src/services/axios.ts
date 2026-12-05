import axios from "axios";

import Cookies from "js-cookie";

const backendBaseUrl = (process.env.NEXT_PUBLIC_BACKENDURL || "http://localhost:8080")
  .trim()
  .replace(/\/+$/, "");

const axiosInstance = axios.create({
  baseURL: backendBaseUrl,
  withCredentials: true,
});

axiosInstance.interceptors.request.use((config) => {
  const token = Cookies.get("jwt");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default axiosInstance;