import axios from "axios";
import { apiPath } from "./baseUrl";

const api = axios.create({
  baseURL: apiPath("/api"),
  withCredentials: true, // for sending cookies
});

export default api;
