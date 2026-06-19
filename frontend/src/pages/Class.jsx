import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import StudentList from "../components/StudentList";
import { getStudentsByClass } from "../api/studentApi";
import { removeStudent, getClassById } from "../api/classApi";
import { FaPlus, FaCheck, FaChartBar, FaArrowLeft } from "react-icons/fa";

export default function ClassPage() {
    const { id } = useParams();
    const location = useLocation();
    const [showStudentList, setShowStudentList] = useState(false);
    const [students, setStudents] = useState([]);
    const [selectedClass, setSelectedClass] = useState(location.state?.selectedClass || null);
    const navigate = useNavigate();

    const handleAddStudent = () => {
        if (!selectedClass) return alert("No class available!");
        setShowStudentList(true);
    };

    const handleTakeAttendance = () => {
        if (!selectedClass) return alert("No class selected!");
        navigate("/attendance", { state: { selectedClass } });
    };

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const res = await getStudentsByClass(selectedClass._id);
                setStudents(res.data);
            } catch (err) {
                console.error(err);
            }
        };
        if (selectedClass) fetchStudents();
    }, [selectedClass]);

    useEffect(() => {
        if (!selectedClass && id) {
            const fetchClass = async () => {
                try {
                    const res = await getClassById(id);
                    setSelectedClass(res.data);
                } catch (err) {
                    console.error(err);
                }
            };
            fetchClass();
        }
    }, [id, selectedClass]);

    if (!selectedClass) return <p className="mt-10 text-center text-sm font-medium text-slate-500">Loading class info...</p>;

    return (
        <div className="flex justify-center py-6 sm:py-8">
            <div className="w-full max-w-4xl rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

                <div className="mb-6 grid gap-3 border-b border-slate-200 pb-4 sm:grid-cols-[auto_1fr_auto] sm:items-center">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center text-sm font-semibold text-slate-600 transition hover:text-indigo-600"
                    >
                        <FaArrowLeft className="mr-2" />
                        <span className="font-semibold">Back</span>
                    </button>
                    {/* Class Title */}
                    <h1 className="break-words text-left text-2xl font-semibold text-slate-900 sm:text-center sm:text-3xl">
                        {selectedClass.name}
                    </h1>
                    <div></div> 
                </div>



                {/* Action Buttons */}
                <div className="mb-6 flex flex-col flex-wrap justify-center gap-3 sm:flex-row">
                    <button
                        onClick={handleAddStudent}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 sm:w-auto"
                    >
                        <FaPlus />
                        Add Student
                    </button>
                    <button
                        onClick={handleTakeAttendance}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:w-auto"
                    >
                        <FaCheck />
                        Take Attendance
                    </button>

                    <button
                        onClick={() => {
                            if (!selectedClass) return alert("No class selected!");
                            navigate("/auto-attendance", { state: { selectedClass } });
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-5 py-2.5 font-semibold text-amber-800 transition hover:bg-amber-100 sm:w-auto"
                    >
                        <FaCheck />
                        Auto Attendance
                    </button>


                    <button
                        onClick={() => {
                            if (!selectedClass) return alert("No class selected!");
                            navigate("/view-attendance", { state: { selectedClass } });
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 sm:w-auto"
                    >
                        <FaChartBar />
                        View Attendance
                    </button>
                </div>

                {/* Students List */}
                <h2 className="mb-4 text-lg font-semibold text-slate-900 sm:text-xl">Students</h2>
                {students.length === 0 ? (
                    <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center text-sm text-slate-500">No students enrolled yet.</p>
                ) : (
                    <ul className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                        {students.map((s) => (
                            <li
                                key={s._id}
                                className="flex flex-col items-start justify-between border-b border-slate-100 px-4 py-3 transition last:border-b-0 hover:bg-slate-50 sm:flex-row sm:items-center"
                            >
                                <span className="mb-2 font-medium text-slate-900 sm:mb-0">
                                    {s.name} <span className="text-sm text-slate-500">({s.rollNo})</span>
                                </span>
                                <button
                                    onClick={async () => {
                                        const confirmDelete = window.confirm(
                                            `Are you sure you want to remove ${s.name}?`
                                        );
                                        if (!confirmDelete) return;

                                        try {
                                            await removeStudent(selectedClass._id, s._id);
                                            setStudents((prev) => prev.filter((stu) => stu._id !== s._id));
                                        } catch (err) {
                                            console.error(err);
                                            alert("Failed to remove student");
                                        }
                                    }}
                                    className="w-full rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 sm:w-auto"
                                >
                                    Remove
                                </button>
                            </li>
                        ))}
                    </ul>
                )}

                {/* Modal */}
                {showStudentList && (
                     <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-3">
                            <StudentList
                                classId={selectedClass._id}
                                onClose={() => setShowStudentList(false)}
                                onStudentAdded={(newStudent) => {
                                    setStudents((prev) => {
                                        if (prev.some((s) => s._id === newStudent._id)) return prev;
                                        return [...prev, newStudent];
                                    });
                                }}
                            />
                     
                    </div>
                )}
            </div>
        </div>
    );
}
