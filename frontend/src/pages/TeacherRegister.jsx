import { useState } from "react";
import api from "../api/api.js";
import { useNavigate, Link } from "react-router-dom";

export default function TeacherRegister() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/teachers/register", form, { withCredentials: true });
      alert("Registration successful!");
      navigate("/login"); 
    } catch (err) {
      console.error(err.response?.data);
      alert("Error: " + (err.response?.data?.message || "Something went wrong"));
    }
  };

  return (
    <div className="professional-panel mx-auto mt-12 w-full max-w-md overflow-hidden rounded-lg">
      <div className="border-b border-slate-200 bg-slate-950 px-8 py-6 text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-indigo-200">Teacher Access</p>
        <h2 className="mt-2 text-2xl font-semibold">Create teacher account</h2>
      </div>
      <div className="p-8">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Name</label>
          <input
            name="name"
            placeholder="Enter your name"
            value={form.name}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
          <input
            name="email"
            type="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
          <input
            name="password"
            type="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          Register
        </button>
      </form>

      {/* Already have account link */}
      <p className="mt-5 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
          Login
        </Link>
      </p>


        <p className="mt-4 text-center text-sm text-slate-500"><Link to="/home" className="hover:text-slate-900">Go back to Home</Link></p>

      </div>
    </div>

  );
}
