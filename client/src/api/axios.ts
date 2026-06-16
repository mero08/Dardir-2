import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL;
const baseURL = apiUrl !== undefined && apiUrl !== "" ? apiUrl : "/api";

const api = axios.create({
  baseURL,
  withCredentials: true,
});

export default api;
