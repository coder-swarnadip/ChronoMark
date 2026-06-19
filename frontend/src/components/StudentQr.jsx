// src/components/StudentQr.jsx
import { useEffect, useState } from "react";
import QRCode from "react-qr-code";
import { getClassforStudents } from "../api/classApi";
import { getQRSession } from "../api/attendanceSessionApi";

export default function StudentQr({ classId, studentId }) {
  const [classInfo, setClassInfo] = useState(null);
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let interval;

    const fetchData = async () => {
      try {
        const { data } = await getClassforStudents(classId);
        setClassInfo(data);

        if (studentId) {
          try {
            const res = await getQRSession(classId, studentId);
            setQrData(JSON.stringify(res.data));
          } catch {
            setQrData(null);
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load class info");
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Auto-refresh QR every 5s in case teacher starts session after student opens page
    interval = setInterval(fetchData, 5000);

    return () => clearInterval(interval);
  }, [classId, studentId]);

  if (loading) return <p className="text-sm text-slate-500">Loading class info...</p>;
  if (error) return <p className="text-sm text-red-600">{error}</p>;

  return (
    <div className="mx-auto mt-4 w-full max-w-xs rounded-lg border border-slate-200 bg-slate-50 p-4 text-center sm:p-5">
      <h2 className="mb-1 text-base font-semibold text-slate-900">{classInfo.name}</h2>
      <p className="mb-4 text-sm text-slate-500">{classInfo.subject}</p>
      {qrData ? (
        <div className="inline-block max-w-full rounded-lg border border-slate-200 bg-white p-3">
          <QRCode value={qrData} size={180} className="h-auto max-w-full" />
        </div>
      ) : (
        <p className="mt-2 text-sm text-slate-500">No active attendance session</p>
      )}
    </div>
  );
}
