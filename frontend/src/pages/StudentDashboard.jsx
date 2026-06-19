import { useEffect, useState } from "react";
import { getStudentProfile } from "../api/studentApi";
import { FaCalendarCheck, FaChalkboardTeacher, FaChartLine, FaGraduationCap, FaIdCard, FaUser } from "react-icons/fa";
import StudentQr from "../components/StudentQr";
import AIChat from "../components/AIChat";

export default function StudentProfile() {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeQrClassId, setActiveQrClassId] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await getStudentProfile();
        setStudent(data);
      } catch (err) {
        console.error("Profile fetch error:", err.response?.data || err.message);
        setError("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const getAttendanceColor = (percentage) => {
    if (percentage >= 85) return "bg-emerald-500";
    if (percentage >= 75) return "bg-amber-500";
    return "bg-rose-500";
  };

  // 🔥 Smart Warning Logic
  const getLowSubjects = () => {
    if (!student?.classes) return [];

    return student.classes.filter(cls => {
      const percent =
        cls.attendance.totalClasses === 0
          ? 0
          : (cls.attendance.attendedClasses / cls.attendance.totalClasses) * 100;

      return percent < 75;
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm font-medium text-slate-500">Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>
      </div>
    );
  }

  const lowSubjects = getLowSubjects();
  const totalClasses = student?.classes?.reduce(
    (sum, cls) => sum + cls.attendance.totalClasses,
    0
  ) || 0;
  const attendedClasses = student?.classes?.reduce(
    (sum, cls) => sum + cls.attendance.attendedClasses,
    0
  ) || 0;
  const overallPercentage = totalClasses
    ? (attendedClasses / totalClasses) * 100
    : 0;

  return (
    <div className="mx-auto my-6 w-full max-w-5xl sm:my-10">

      {/* 🔥 Warning Banner */}
      {lowSubjects.length > 0 && (
        <div className="mb-6 rounded-lg border border-red-100 bg-red-50 p-4 text-sm font-medium text-red-700 shadow-sm">
          You have low attendance in:{" "}
          <strong>{lowSubjects.map(s => s.subject).join(", ")}</strong>
        </div>
      )}

      {/* Profile Card */}
      <div className="professional-panel mb-8 overflow-hidden rounded-lg">
        <div className="bg-slate-950 px-4 py-6 text-white sm:px-6 sm:py-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/10 text-indigo-200 sm:h-14 sm:w-14">
                <FaUser className="h-7 w-7" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-indigo-200 sm:text-sm sm:tracking-[0.22em]">Student Dashboard</p>
                <p className="mt-2 break-words text-2xl font-semibold tracking-tight sm:text-3xl">{student?.name}</p>
                <p className="mt-1 break-all text-sm text-slate-300">{student?.email}</p>
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/10 px-4 py-3 sm:text-right">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-300">Overall</p>
              <p className="mt-1 text-3xl font-semibold">{overallPercentage.toFixed(1)}%</p>
            </div>
          </div>
        </div>

        <div className="grid gap-3 bg-white p-3 sm:grid-cols-2 sm:p-4 lg:grid-cols-4">
          <div className="metric-card rounded-lg p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Roll No</p>
              <FaIdCard className="text-indigo-500" />
            </div>
            <p className="mt-3 text-2xl font-semibold text-slate-950">{student?.rollNo}</p>
          </div>
          <div className="metric-card rounded-lg p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Classes</p>
              <FaGraduationCap className="text-emerald-500" />
            </div>
            <p className="mt-3 text-2xl font-semibold text-slate-950">{student?.classes?.length}</p>
          </div>
          <div className="metric-card rounded-lg p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Present</p>
              <FaCalendarCheck className="text-indigo-500" />
            </div>
            <p className="mt-3 text-2xl font-semibold text-slate-950">{attendedClasses}/{totalClasses}</p>
          </div>
          <div className="metric-card rounded-lg p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Status</p>
              <FaChartLine className="text-amber-500" />
            </div>
            <p className="mt-3 text-lg font-semibold text-slate-950">
              {overallPercentage >= 75 ? "On Track" : "Needs Focus"}
            </p>
          </div>
        </div>
      </div>

      {/* Classes */}
      <div className="professional-panel rounded-lg p-4 sm:p-6">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-400">Attendance Detail</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-950 sm:text-2xl">Your Classes</h2>
          </div>
        </div>

        {student?.classes?.length > 0 ? (
          <ul className="grid gap-4">
            {student.classes.map((cls) => {
              const percentage =
                cls.attendance.totalClasses === 0
                  ? 0
                  : (cls.attendance.attendedClasses / cls.attendance.totalClasses) * 100;

              const color = getAttendanceColor(percentage);

              return (
                <li key={cls._id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-200 sm:p-5">

                  <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <p className="break-words text-base font-semibold text-slate-900 sm:text-lg">
                      <FaChalkboardTeacher className="mr-2 inline shrink-0 text-slate-400" />
                      {cls.name}
                    </p>

                    <div className="flex items-center justify-between gap-2 sm:justify-end">
                      <button
                        onClick={() =>
                          setActiveQrClassId(activeQrClassId === cls._id ? null : cls._id)
                        }
                        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                      >
                        QR
                      </button>

                      <span className={`font-bold ${color.replace("bg", "text")}`}>
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-500">Subject: {cls.subject}</p>

                  {activeQrClassId === cls._id && (
                    <StudentQr classId={cls._id} studentId={student._id} />
                  )}

                  {/* Progress */}
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      style={{ width: `${percentage}%` }}
                      className={`${color} h-full rounded-full`}
                    ></div>
                  </div>

                  {/* 🔥 Smart Suggestion */}
                  {percentage < 75 && (
                    <p className="mt-2 text-xs font-medium text-red-600">
                      Attend more classes to reach 75%
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">No classes found.</p>
        )}
      </div>

      {/* 🤖 AI Assistant */}
      <AIChat student={student} />
    </div>
  );
}
