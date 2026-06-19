import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getStudentsByClass } from "../api/studentApi";
import { markAttendance } from "../api/attendanceApi";
import { FaArrowLeft, FaCheckCircle, FaExclamationCircle, FaSpinner } from "react-icons/fa";

export default function AttendancePage() {
  const location = useLocation();
  const { selectedClass } = location.state;

  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await getStudentsByClass(selectedClass._id);
        setStudents(res.data);
        
        // default: everyone absent
        const initialAttendance = {};
        res.data.forEach((s) => {
          initialAttendance[s._id] = "Absent";
        });
        setAttendance(initialAttendance);
      } catch (err) {
        console.troll("Failed to fetch students:", err);
      } finally {
        setLoading(false);
      }
    };

    if (selectedClass) fetchStudents();
  }, [selectedClass]);

  // Handle a click on a student row to toggle attendance
  const toggleAttendance = (studentId) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: prev[studentId] === "Present" ? "Absent" : "Present",
    }));
  };

  const handleSaveAttendance = async () => {
    const records = students.map((s) => ({
      studentId: s._id,
      status: attendance[s._id],
    }));

    try {
      setSaving(true);
      await markAttendance({ classId: selectedClass._id, records });
      setMessage({ type: "success", text: "Attendance saved successfully!" });
      // Redirect after a short delay to allow the user to see the message
      setTimeout(() => navigate(`/class/${selectedClass._id}`), 500);
    } catch (err) {
      console.error("Error saving attendance:", err);
      setMessage({ type: "error", text: "Failed to save attendance." });
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return <p className="p-6 text-center text-sm font-medium text-slate-500">Loading students...</p>;

  return (
    <div className="flex min-h-screen items-start justify-center py-6 font-sans sm:py-8">
      <div className="w-full max-w-2xl rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-8">
        
        {/* Header and Back Button */}
        <div className="mb-6 grid gap-3 border-b border-slate-200 pb-4 sm:grid-cols-[auto_1fr_auto] sm:items-center">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-sm font-semibold text-slate-600 transition hover:text-indigo-600"
          >
            <FaArrowLeft className="mr-2" />
            <span className="font-semibold">Back</span>
          </button>
          <h1 className="break-words text-left text-xl font-semibold text-slate-900 sm:text-center sm:text-2xl">
            Attendance – {selectedClass.name}
          </h1>
          <div></div>
        </div>

        {/* Message Alert */}
        {message && (
          <div
            className={`mb-6 flex items-center gap-2 rounded-lg border p-4 text-sm font-semibold ${
              message.type === "success"
                ? "border-emerald-100 bg-emerald-50 text-emerald-700"
                : "border-red-100 bg-red-50 text-red-700"
            }`}
          >
            {message.type === "success" ? <FaCheckCircle /> : <FaExclamationCircle />}
            {message.text}
          </div>
        )}

        {/* Student list */}
        <ul className="divide-y divide-slate-100">
          {students.map((s) => (
            <li
              key={s._id}
              className="cursor-pointer rounded-lg px-2 py-3 transition hover:bg-slate-50"
              onClick={() => toggleAttendance(s._id)}
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="break-words font-medium text-slate-900">
                  {s.name}{" "}
                  <span className="text-sm text-slate-500">({s.rollNo})</span>
                </span>
                <span
                  className={`w-20 rounded-md py-1 text-center text-sm font-semibold transition-all ${
                    attendance[s._id] === "Present"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {attendance[s._id]}
                </span>
              </div>
            </li>
          ))}
        </ul>

        {/* Save button */}
        <button
          onClick={handleSaveAttendance}
          disabled={saving}
          className="mt-6 flex w-full items-center justify-center rounded-lg bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          {saving ? (
            <>
              <FaSpinner className="animate-spin mr-2" /> Saving...
            </>
          ) : (
            "Save Attendance"
          )}
        </button>
      </div>
    </div>
  );
}
