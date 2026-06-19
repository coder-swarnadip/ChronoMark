import React, { useEffect, useState } from "react";
import { addStudent } from "../api/classApi";
import { getAllStudents } from "../api/studentApi";

export default function StudentList({ classId, onClose, onStudentAdded }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await getAllStudents();
        setStudents(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const handleAdd = async (studentId) => {
    try {
      const res = await addStudent(classId, studentId);

      if (onStudentAdded) {
        onStudentAdded(res.data.student); // send new student data
      }

      onClose(); // Close modal
    } catch (err) {
      console.error(err);
      alert("Failed to add student");
    }
  };

  if (loading) return <div className="p-6 text-center text-sm font-medium text-slate-500">Loading students...</div>;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-3 sm:items-center sm:p-4">
      <div className="relative max-h-[80dvh] w-full max-w-md overflow-y-auto rounded-lg bg-white p-5 shadow-lg sm:max-h-[500px] sm:p-6">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-3 top-3 text-xl text-slate-400 transition hover:text-slate-700"
        >
          ✕
        </button>

        {/* Heading */}
        <h2 className="mb-4 text-xl font-semibold text-slate-900">
          All Students
        </h2>

        {students.length === 0 ? (
          <p className="text-sm text-slate-500">No students found.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {students.map((s) => (
              <li
                key={s._id}
                className="flex items-center justify-between gap-3 rounded-lg px-2 py-3 transition hover:bg-slate-50"
              >
                <span className="min-w-0 break-words font-medium text-slate-900">
                  {s.name} <span className="text-sm text-slate-500">({s.rollNo})</span>
                </span>
                <button
                  onClick={() => handleAdd(s._id)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white transition hover:bg-indigo-700"
                >
                  +
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
