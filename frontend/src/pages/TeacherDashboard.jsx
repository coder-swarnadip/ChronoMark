import React, { useEffect, useState } from "react";
import { getMyClasses, createClass, deleteClass } from "../api/classApi.js";
import ClassCard from "../components/ClassCard.jsx";
import EditClass from "../components/EditClass.jsx";
import { getTeacherProfile } from "../api/teacherApi.js";
import { useNavigate } from "react-router-dom";
import { FaBookOpen, FaLayerGroup, FaPlus, FaSpinner, FaTimes, FaUserCircle } from "react-icons/fa";
import ConfirmDelete from "../components/ConfirmDelete.jsx";
import AIChat from "../components/AIChat.jsx";

const TeacherDashboard = () => {
  const [classes, setClasses] = useState([]);
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [classToDelete, setClassToDelete] = useState(null);
  const [editingClass, setEditingClass] = useState(null);
  const [formData, setFormData] = useState({ name: "", subject: "" });
  const navigate = useNavigate();



  const fetchClasses = async () => {
    try {
      const res = await getMyClasses();
      setClasses(res.data);
    } catch (err) {
      console.error("Failed to fetch classes:", err.response?.data || err.message);
    }
  };

  const fetchTeacher = async () => {
    try {
      const res = await getTeacherProfile();
      setTeacher(res.data);
    } catch (err) {
      console.error("Failed to fetch teacher:", err.response?.data || err.message);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      await Promise.all([fetchClasses(), fetchTeacher()]);
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createClass(formData);
      setFormData({ name: "", subject: "" });
      setShowCreateModal(false);
      fetchClasses();
    } catch (err) {
      console.error("Failed to create class:", err.response?.data || err.message);
    }
  };

  const handleDelete = (cls) => {
    setClassToDelete(cls);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteClass(classToDelete._id);
      fetchClasses();
      setShowDeleteModal(false);
      setClassToDelete(null);
    } catch (err) {
      console.error("Failed to delete class:", err.response?.data || err.message);
    }
  };

  const handleEdit = (classData) => {
    setEditingClass(classData);
  };

  const handleView = (cls) => {
    navigate(`/class/${cls._id}`, { state: { selectedClass: cls } });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <FaSpinner className="animate-spin text-4xl text-indigo-600" />
        <p className="ml-4 text-sm font-semibold text-slate-500">Loading dashboard...</p>
      </div>
    );
  }

  const subjectCount = new Set(classes.map((cls) => cls.subject).filter(Boolean)).size;
  const latestClass = classes[0]?.name || "No classes yet";

  return (
    <div className="min-h-screen py-6 font-sans sm:py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="professional-panel mb-6 overflow-hidden rounded-lg">
          <div className="border-b border-white/10 bg-slate-950 px-4 py-6 text-white sm:px-6 sm:py-7">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-start gap-3 sm:items-center">
                <div className="shrink-0 rounded-lg border border-white/10 bg-white/10 p-3 text-indigo-200">
                  <FaUserCircle className="h-10 w-10" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-indigo-200 sm:text-sm sm:tracking-[0.22em]">Teacher Workspace</p>
                  <h1 className="mt-2 break-words text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                    Hello, {teacher?.name}
                  </h1>
                  <p className="mt-1 text-sm text-slate-300">
                    Manage classes, students, attendance, and AI insights from one clean workspace.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex w-full items-center justify-center rounded-lg bg-white px-5 py-2.5 font-semibold text-slate-950 shadow-sm transition hover:bg-indigo-50 sm:w-auto"
              >
                <FaPlus className="mr-2" />
                Create New Class
              </button>
            </div>
          </div>
          <div className="grid gap-3 bg-white p-3 sm:grid-cols-3 sm:p-4">
            <div className="metric-card rounded-lg p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">Classes</p>
                <FaLayerGroup className="text-indigo-500" />
              </div>
              <p className="mt-3 text-3xl font-semibold text-slate-950">{classes.length}</p>
              <p className="mt-1 text-xs text-slate-500">Total created classes</p>
            </div>
            <div className="metric-card rounded-lg p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">Subjects</p>
                <FaBookOpen className="text-emerald-500" />
              </div>
              <p className="mt-3 text-3xl font-semibold text-slate-950">{subjectCount}</p>
              <p className="mt-1 text-xs text-slate-500">Unique subject areas</p>
            </div>
            <div className="metric-card rounded-lg p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">Latest</p>
                <span className="rounded-full bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700">Class</span>
              </div>
              <p className="mt-3 truncate text-xl font-semibold text-slate-950">{latestClass}</p>
              <p className="mt-1 text-xs text-slate-500">Most recent item in your list</p>
            </div>
          </div>
        </div>
        <div className="mb-6 flex flex-col justify-between gap-4 sm:mb-8 sm:flex-row sm:items-end">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-400">Class Library</p>
              <h2 className="mt-1 text-xl font-semibold text-slate-950 sm:text-2xl">Your Classes</h2>
            </div>
          </div>
        </div>

        {/* Classes Section */}
        <div>
          {classes.length === 0 ? (
            <div className="professional-panel rounded-lg py-14 text-center">
              <p className="text-sm text-slate-500">No classes created yet. Click "Create New Class" to get started.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {classes.map((cls) => (
                <ClassCard
                  key={cls._id}
                  classData={cls}
                  onEdit={() => handleEdit(cls)}
                  onDelete={() => handleDelete(cls)}
                  onView={handleView}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Class Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="max-h-[calc(100vh-32px)] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-5 shadow-lg sm:p-8">
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">Create a New Class</h2>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
                <FaTimes className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="mb-4">
                <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700">Class Name</label>
                <input
                  type="text"
                  id="name"
                  placeholder="e.g., Grade 10-A"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div className="mb-6">
                <label htmlFor="subject" className="mb-1.5 block text-sm font-medium text-slate-700">Subject</label>
                <input
                  type="text"
                  id="subject"
                  placeholder="e.g., Mathematics"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Create Class
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Deletion */}
      {showDeleteModal && (
        <ConfirmDelete
          message={`Are you sure you want to delete the class "${classToDelete?.name}"? This action cannot be undone.`}
          onConfirm={confirmDelete}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}

      {/* Edit Class Modal */}
      {editingClass && (
        <EditClass
          classData={editingClass}
          onClose={() => setEditingClass(null)}
          onUpdated={fetchClasses}
        />
      )}

      <AIChat role="teacher" teacher={teacher} classes={classes} />
    </div>
  );
};

export default TeacherDashboard;
