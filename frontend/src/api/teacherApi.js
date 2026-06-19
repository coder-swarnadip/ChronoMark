import axios from "axios";
import { apiPath } from "./baseUrl";

const API = axios.create({
  baseURL: apiPath("/api/teachers"),
  withCredentials: true, // 👈 send cookies
});

// API calls
export const getTeacherProfile = () => API.get("/profile");
export const loginTeacher = (formData) => API.post("/login", formData);
export const registerTeacher = (formData) => API.post("/register", formData);
export const logoutTeacher = () => API.post("/logout");
