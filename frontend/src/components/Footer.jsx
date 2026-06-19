import React from "react";
import { useNavigate } from "react-router-dom";
import { FaChalkboardTeacher, FaQrcode, FaUserGraduate } from "react-icons/fa";
import Logo from "../assets/Logo1.png";

const footerLinks = [
  {
    title: "Students",
    links: [
      { label: "Student Login", path: "/studentLogin" },
      { label: "Student Register", path: "/studentRegister" },
    ],
  },
  {
    title: "Teachers",
    links: [
      { label: "Teacher Login", path: "/login" },
      { label: "Teacher Register", path: "/register" },
    ],
  },
];

const Footer = () => {
  const navigate = useNavigate();

  return (
    <footer className="mt-12 border-t border-slate-200/80 bg-slate-950 text-slate-300 sm:mt-16">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr] lg:gap-10">
          <div>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="flex items-center gap-3 text-left"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-white/10">
                <img src={Logo} alt="ChronoMark logo" className="h-8 w-8" />
              </span>
              <span>
                <span className="text-2xl font-black text-indigo-300">Chrono</span>
                <span className="text-2xl font-semibold text-white">Mark</span>
              </span>
            </button>
            <p className="mt-4 max-w-md text-sm leading-6 text-slate-400">
              A focused attendance workspace for students, teachers, QR sessions,
              and AI-assisted attendance insights.
            </p>

            <div className="mt-6 grid max-w-lg grid-cols-3 gap-2 sm:gap-3">
              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <FaUserGraduate className="text-indigo-300" />
                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Student
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <FaChalkboardTeacher className="text-indigo-300" />
                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Teacher
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <FaQrcode className="text-indigo-300" />
                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  QR Session
                </p>
              </div>
            </div>
          </div>

          {footerLinks.map((group) => (
            <div key={group.title} className="sm:pt-1">
              <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-white">
                {group.title}
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                {group.links.map((link) => (
                  <li key={link.path}>
                    <button
                      type="button"
                      onClick={() => navigate(link.path)}
                      className="text-slate-400 transition hover:text-white"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-slate-500 sm:mt-10 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ChronoMark. All rights reserved.</p>
          <p>Attendance management for academic teams.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
