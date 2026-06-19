import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getAttendanceByClassAndDate } from "../api/attendanceApi";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";

export default function ViewAttendance() {
  
   
  const { state } = useLocation();
  const { selectedClass } = state;

  const [date, setDate] = useState(new Date().toISOString().split("T")[0]); // today
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAttendance = async () => {
      if (!selectedClass) return;
      setLoading(true);
      try {
        const res = await getAttendanceByClassAndDate(selectedClass._id, date);
        setAttendanceRecords(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch attendance");
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, [selectedClass, date]);
 const navigate = useNavigate();
  return (
    <div className="flex min-h-screen items-start justify-center py-6 sm:py-8">
      <div className="w-full max-w-4xl rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-8">

        <div className="mb-6 grid gap-3 border-b border-slate-200 pb-4 sm:grid-cols-[auto_1fr_auto] sm:items-center">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-sm font-semibold text-slate-600 transition hover:text-indigo-600"
          >
            <FaArrowLeft className="mr-2" />
            <span className="font-semibold">Back</span>
          </button>
          {/* Header */}
          <h1 className="break-words text-left text-xl font-semibold text-slate-900 sm:text-center sm:text-2xl">
            Attendance – {selectedClass?.name}
          </h1>
          <div></div> 
        </div>



        {/* Date Picker */}
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-center">
          <label className="text-sm font-semibold text-slate-700 sm:mr-3">Select Date:</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-auto"
          />
        </div>

        {/* Content */}
        {loading ? (
          <p className="text-center text-sm text-slate-500">Loading attendance...</p>
        ) : error ? (
          <p className="text-center text-sm font-semibold text-red-600">{error}</p>
        ) : attendanceRecords.length === 0 ? (
          <p className="text-center text-sm text-slate-500">No attendance records found for this date.</p>
        ) : (
          <>
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[560px] overflow-hidden rounded-lg border border-slate-200 text-sm">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="px-4 py-3 text-left">Student</th>
                  <th className="px-4 py-3 text-center">Roll No</th>
                  <th className="px-4 py-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {attendanceRecords.map((rec, index) => (
                  <tr
                    key={rec._id}
                    className={`transition hover:bg-slate-50 ${index % 2 === 0 ? "bg-slate-50" : "bg-white"
                      }`}
                  >
                    <td className="border-b border-slate-100 px-4 py-3">{rec.studentId?.name}</td>
                    <td className="border-b border-slate-100 px-4 py-3 text-center">
                      {rec.studentId?.rollNo}
                    </td>
                    <td className="border-b border-slate-100 px-4 py-3 text-center">
                      <span
                        className={`rounded-md px-3 py-1 text-sm font-semibold ${rec.status === "Present"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-100 text-red-700"
                          }`}
                      >
                        {rec.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid gap-3 sm:hidden">
            {attendanceRecords.map((rec) => (
              <div key={rec._id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words font-semibold text-slate-950">{rec.studentId?.name}</p>
                    <p className="mt-1 text-sm text-slate-500">Roll No: {rec.studentId?.rollNo}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-md px-3 py-1 text-sm font-semibold ${rec.status === "Present"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-red-100 text-red-700"
                      }`}
                  >
                    {rec.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
          </>
        )}
      </div>
    </div>
  );
}
