import React from "react";
import { useNavigate } from "react-router-dom";
import { FaChalkboardTeacher, FaUserGraduate } from "react-icons/fa";

const Home = ({ isAuthenticated, isAuthenticatedStudent }) => {
  const navigate = useNavigate();

  return (
    <div className="relative z-0 mx-auto flex min-h-[calc(100vh-88px)] max-w-7xl items-center px-4 py-12">
      <div className="grid w-full gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-center">
        <div className="professional-panel overflow-hidden rounded-lg">
          <div className="bg-slate-950 px-8 py-10 text-white md:px-10 md:py-12">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-indigo-200">
              ChronoMark
            </p>
            <h1 className="mt-4 max-w-2xl text-5xl font-semibold tracking-tight md:text-6xl">
              Attendance management that feels organized.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">
              A focused workspace for class attendance, student progress, QR sessions, and AI-powered insights.
            </p>
          </div>
          <div className="grid gap-3 bg-white p-4 sm:grid-cols-3">
            <div className="metric-card rounded-lg p-4">
              <p className="text-sm font-medium text-slate-500">Track</p>
              <p className="mt-2 text-xl font-semibold text-slate-950">Daily attendance</p>
            </div>
            <div className="metric-card rounded-lg p-4">
              <p className="text-sm font-medium text-slate-500">Scan</p>
              <p className="mt-2 text-xl font-semibold text-slate-950">QR sessions</p>
            </div>
            <div className="metric-card rounded-lg p-4">
              <p className="text-sm font-medium text-slate-500">Review</p>
              <p className="mt-2 text-xl font-semibold text-slate-950">AI insights</p>
            </div>
          </div>
        </div>

        <div className="professional-panel rounded-lg p-6">
          <div className="mb-6">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-400">Access</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">Choose your workspace</h2>
          </div>

          {/* Logo */}
          {isAuthenticated || isAuthenticatedStudent ? (
            isAuthenticated ? (
              <button
                onClick={() => navigate("/profile")}
                className="w-full rounded-lg bg-slate-950 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Go to Dashboard
              </button>
            ) : (
              <button
                onClick={() => navigate("/studentProfile")}
                className="w-full rounded-lg bg-slate-950 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Go to Student Dashboard
              </button>
            )
          ) : (
            <div className="grid gap-4">
              <button
                onClick={() => navigate("/studentLogin")}
                className="group flex w-full items-center gap-4 rounded-lg border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 group-hover:bg-white">
                  <FaUserGraduate />
                </span>
                <span>
                  <span className="block font-semibold text-slate-950">Student Login</span>
                  <span className="mt-1 block text-sm text-slate-500">View attendance, QR, and subject progress.</span>
                </span>
              </button>

              <button
                onClick={() => navigate("/login")}
                className="group flex w-full items-center gap-4 rounded-lg border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-700 group-hover:bg-white">
                  <FaChalkboardTeacher />
                </span>
                <span>
                  <span className="block font-semibold text-slate-950">Teacher Login</span>
                  <span className="mt-1 block text-sm text-slate-500">Manage classes, sessions, and attendance records.</span>
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
