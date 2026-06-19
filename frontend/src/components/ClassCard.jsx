import React from "react";
import { FaEye, FaEdit, FaTrashAlt } from "react-icons/fa";

const ClassCard = ({ classData, onEdit, onDelete, onView }) => {
  return (
    <div className="group flex min-h-44 flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
      {/* Card Content */}
      <div className="min-w-0 p-4 sm:p-5">
        <div className="mb-4 h-1.5 w-12 rounded-full bg-indigo-500"></div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Class</p>
        <h3 className="mt-2 break-words text-lg font-semibold capitalize text-slate-950 sm:text-xl">
          {classData.name}
        </h3>
        <span className="mt-3 inline-flex rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600">
          {classData.subject}
        </span>
      </div>

      {/* Card Actions */}
      <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50/70 p-3">
        <button
          onClick={() => onView(classData)}
          className="rounded-lg bg-slate-950 p-2.5 text-white shadow-sm transition hover:bg-indigo-700"
          aria-label="View Class"
        >
          <FaEye />
        </button>
        <button
          onClick={() => onEdit(classData)}
          className="rounded-lg border border-slate-300 bg-white p-2.5 text-slate-700 transition hover:bg-slate-50"
          aria-label="Edit Class"
        >
          <FaEdit />
        </button>
        <button
          onClick={() => onDelete(classData._id)}
          className="rounded-lg bg-rose-600 p-2.5 text-white shadow-sm transition hover:bg-rose-700"
          aria-label="Delete Class"
        >
          <FaTrashAlt />
        </button>
      </div>
    </div>
  );
};

export default ClassCard;
