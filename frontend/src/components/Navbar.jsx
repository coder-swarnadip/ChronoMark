import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { logoutTeacher } from "../api/teacherApi";
import { logoutStudent } from "../api/studentApi";
import { FiLogIn } from "react-icons/fi";
import Logo from "../assets/Logo1.png";

const Navbar = ({
  teacherName,
  studentName,
  isAuthenticated,
  isAuthenticatedStudent,
  setIsAuthenticated,
  setIsAuthenticatedStudent,
}) => {
  const navigate = useNavigate();
  const [message, setMessage] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = async () => {
    try {
      if (isAuthenticated) {
        await logoutTeacher();
        setIsAuthenticated(false);
      }
      if (isAuthenticatedStudent) {
        await logoutStudent();
        setIsAuthenticatedStudent(false);
      }

      setMessage({
        type: "success",
        text: "You have been logged out successfully.",
      });
      setTimeout(() => {
        setMessage(null);
        navigate("/");
      });
    } catch (err) {
      console.error("Logout failed", err);
      setMessage({ type: "error", text: "Logout failed. Please try again." });
    }
  };

  const goToProfile = () => {
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
      {/* Logo */}
      <div
        onClick={goToProfile}
        className="cursor-pointer focus:outline-none"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 shadow-sm">
            <img src={Logo} alt="Logo" className="h-7 w-7" />
          </div>
          <div className="leading-none">
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-indigo-600">
                Chrono
              </span>
              <span className="text-xl font-semibold text-slate-900">
                Mark
              </span>
            </div>
            <p className="mt-1 hidden text-[11px] font-medium uppercase tracking-[0.2em] text-slate-400 sm:block">
              Attendance OS
            </p>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex items-center gap-2 md:gap-3 relative">
        {!isAuthenticated && !isAuthenticatedStudent ? (
          <>
          
            <button
              onClick={() => navigate("/login")}
              className="hidden rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 sm:block"
            >
              Teacher Login
            </button>
            <button
              onClick={() => navigate("/studentLogin")}
              className="hidden rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:block"
            >
              Student Login
            </button>

            {/* Mobile dropdown */}
            <div className="sm:hidden relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="rounded-lg bg-slate-950 p-2 text-white shadow-sm transition hover:bg-indigo-700"
              >
                <FiLogIn size={22} />
              </button>

              {/* Dropdown menu */}
              {dropdownOpen && (
                <div className="absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      navigate("/login");
                    }}
                    className="block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Teacher Login
                  </button>
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      navigate("/studentLogin");
                    }}
                    className="block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Student Login
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            {isAuthenticated && (
              <span className="hidden rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700 sm:block">
                Teacher: {teacherName}
              </span>
            )}
            {isAuthenticatedStudent && (
              <span className="hidden rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700 sm:block">
                Student: {studentName}
              </span>
            )}
            <button
              onClick={handleLogout}
              className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700"
            >
              Logout
            </button>
          </>
        )}
      </div>

      {/* Toast */}
      {message && (
        <div
          className={`fixed bottom-4 left-1/2 z-[9999] -translate-x-1/2 rounded-lg px-5 py-3 text-sm font-semibold text-white shadow-lg ${
            message.type === "success" ? "bg-emerald-600" : "bg-rose-600"
          }`}
        >
          {message.text}
        </div>
      )}
      </div>
    </nav>
  );
};

export default Navbar;
