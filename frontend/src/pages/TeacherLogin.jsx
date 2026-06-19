import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api.js";

export default function TeacherLogin({ setIsAuthenticated, setTeacherName }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const { data } = await api.post("/teachers/login", form, { withCredentials: true });

      setSuccess("Login successful! Redirecting...");
      setIsAuthenticated(true);
      setTeacherName(data.name);

      navigate("/profile");
    } catch (err) {
      console.error(err.response?.data);
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="professional-panel mx-auto mt-12 w-full max-w-md overflow-hidden rounded-lg">
      <div className="border-b border-slate-200 bg-slate-950 px-8 py-6 text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-indigo-200">Teacher Access</p>
        <h2 className="mt-2 text-2xl font-semibold">Sign in to ChronoMark</h2>
      </div>
      <div className="p-8">

      {error && <p className="mb-4 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {success && <p className="mb-4 rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-700">{success}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter your password"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        Don’t have an account?{" "}
        <Link to="/Register" className="font-semibold text-indigo-600 hover:text-indigo-700">
          Register
        </Link>
      </p>

        <p className="mt-4 text-center text-sm text-slate-500"><Link to="/" className="hover:text-slate-900">Go back to Home</Link></p>

      </div>
    </div>
  );
}
