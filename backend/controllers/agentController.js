require("dotenv").config();

const { GoogleGenAI, Type } = require("@google/genai");
const Attendance = require("../models/Attendance");
const AttendanceSession = require("../models/AttendanceSession");
const Class = require("../models/Class");
const Student = require("../models/Student");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const AGENT_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";
const MIN_ATTENDANCE_PERCENTAGE = 75;

const noArgumentParameters = {
  type: Type.OBJECT,
  properties: {},
};

const createNoArgumentTool = (name, description) => ({
  name,
  description,
  parameters: noArgumentParameters,
});

const toId = (value) => String(value?._id || value || "");

const toPercentage = (present, total) =>
  total ? Number(((present / total) * 100).toFixed(2)) : 0;

const validateAgentRequest = (req, res) => {
  const { message } = req.body;

  if (!message || typeof message !== "string" || !message.trim()) {
    res.status(400).json({ error: "Message is required" });
    return null;
  }

  if (!process.env.GEMINI_API_KEY) {
    res.status(500).json({ error: "Gemini AI agent is not configured" });
    return null;
  }

  return message.trim();
};

const runToolRouter = async ({ message, systemInstruction, tools }) => {
  const response = await ai.models.generateContent({
    model: AGENT_MODEL,
    contents: [
      {
        role: "user",
        parts: [{ text: message }],
      },
    ],
    config: {
      systemInstruction,
      tools: [{ functionDeclarations: tools }],
    },
  });

  const functionCalls = response.functionCalls || [];

  return {
    toolName: functionCalls[0]?.name,
    fallbackText: response.text,
  };
};

// ================= STUDENT HELPERS =================

const checkEligibility = (percentage) => ({
  eligible: percentage >= MIN_ATTENDANCE_PERCENTAGE,
  message:
    percentage >= MIN_ATTENDANCE_PERCENTAGE
      ? "You are eligible for exams."
      : "You are not eligible yet. Attendance is below 75%.",
});

const predictRisk = (present, total) => {
  if (total === 0) {
    return {
      risk: false,
      message: "No attendance records found yet.",
    };
  }

  for (let missed = 1; missed <= 10; missed++) {
    const futurePercentage = toPercentage(present, total + missed);

    if (futurePercentage < MIN_ATTENDANCE_PERCENTAGE) {
      return {
        risk: true,
        missedClasses: missed,
        message: `If you miss ${missed} more class(es), you may fall below 75%.`,
      };
    }
  }

  return {
    risk: false,
    message: "You are safe for now if you maintain attendance.",
  };
};

const buildSubjectStats = (records) => {
  const subjectMap = new Map();

  records.forEach((record) => {
    const subject = record.classId?.subject;
    if (!subject) return;

    if (!subjectMap.has(subject)) {
      subjectMap.set(subject, { subject, totalClasses: 0, presentClasses: 0 });
    }

    const stats = subjectMap.get(subject);
    stats.totalClasses += 1;

    if (record.status === "Present") {
      stats.presentClasses += 1;
    }
  });

  return [...subjectMap.values()].map((stats) => ({
    ...stats,
    absentClasses: stats.totalClasses - stats.presentClasses,
    percentage: toPercentage(stats.presentClasses, stats.totalClasses),
  }));
};

const getLowAttendanceSubjects = (records) => {
  const lowSubjects = buildSubjectStats(records).filter(
    (stats) => stats.percentage < MIN_ATTENDANCE_PERCENTAGE
  );

  return lowSubjects.length
    ? lowSubjects
    : [{ message: "All subjects with attendance records are above 75%." }];
};

const getRequiredClassesPerSubject = (records) => {
  const stats = buildSubjectStats(records);

  if (!stats.length) {
    return [{ message: "No subject-wise attendance records found." }];
  }

  return stats.map((subjectStats) => {
    let neededClasses = 0;
    const { totalClasses, presentClasses } = subjectStats;

    while (
      (presentClasses + neededClasses) /
        (totalClasses + neededClasses || 1) <
      MIN_ATTENDANCE_PERCENTAGE / 100
    ) {
      neededClasses += 1;
    }

    return {
      ...subjectStats,
      neededClasses,
      message:
        neededClasses === 0
          ? "Already above 75%."
          : `Attend next ${neededClasses} class(es) to reach 75%.`,
    };
  });
};

const getStudentToolResult = async (toolName, studentId) => {
  const records = await Attendance.find({ studentId }).populate("classId");
  const totalClasses = records.length;
  const presentClasses = records.filter((record) => record.status === "Present").length;
  const percentage = toPercentage(presentClasses, totalClasses);

  switch (toolName) {
    case "getAttendance":
      return {
        totalClasses,
        presentClasses,
        absentClasses: totalClasses - presentClasses,
        percentage,
      };

    case "checkEligibility":
      return checkEligibility(percentage);

    case "predictRisk":
      return predictRisk(presentClasses, totalClasses);

    case "getLowAttendanceSubjects":
      return getLowAttendanceSubjects(records);

    case "getRequiredClassesPerSubject":
      return getRequiredClassesPerSubject(records);

    default:
      return null;
  }
};

const formatStudentReply = (toolName, result) => {
  if (toolName === "getAttendance") {
    return `Your attendance is ${result.percentage}% (${result.presentClasses}/${result.totalClasses} present).`;
  }

  if (toolName === "checkEligibility" || toolName === "predictRisk") {
    return result.message;
  }

  if (toolName === "getLowAttendanceSubjects") {
    if (Array.isArray(result) && result[0]?.message) return result[0].message;

    return result
      .map(
        (item) =>
          `${item.subject}: ${item.percentage}% (${item.presentClasses}/${item.totalClasses} present)`
      )
      .join("\n");
  }

  if (toolName === "getRequiredClassesPerSubject") {
    if (Array.isArray(result) && result[0]?.message && !result[0]?.subject) {
      return result[0].message;
    }

    return result
      .map((item) => `${item.subject}: ${item.percentage}% - ${item.message}`)
      .join("\n");
  }

  return "I can help with attendance, eligibility, risk, low subjects, and required classes.";
};

// ================= TEACHER HELPERS =================

const getTeacherData = async (teacherId) => {
  const classes = await Class.find({ teacher: teacherId }).lean();
  const classIds = classes.map((classItem) => classItem._id);

  const [students, records, activeSessions] = await Promise.all([
    Student.find({ classes: { $in: classIds } })
      .select("name rollNo email classes")
      .lean(),
    Attendance.find({ classId: { $in: classIds } })
      .populate("studentId", "name rollNo email")
      .populate("classId", "name subject")
      .lean(),
    AttendanceSession.find({ classId: { $in: classIds }, status: "OPEN" })
      .populate("classId", "name subject")
      .lean(),
  ]);

  return { classes, students, records, activeSessions };
};

const getStudentsForClass = (students, classId) =>
  students.filter((student) =>
    (student.classes || []).some((studentClassId) => toId(studentClassId) === toId(classId))
  );

const getRecordsForClass = (records, classId) =>
  records.filter((record) => toId(record.classId) === toId(classId));

const getRecordsForStudentInClass = (records, studentId, classId) =>
  records.filter(
    (record) =>
      toId(record.studentId) === toId(studentId) &&
      toId(record.classId) === toId(classId)
  );

const getTeacherOverview = ({ classes, students, records, activeSessions }) => {
  const presentRecords = records.filter((record) => record.status === "Present").length;

  return {
    totalClasses: classes.length,
    totalStudents: students.length,
    totalAttendanceRecords: records.length,
    presentRecords,
    absentRecords: records.length - presentRecords,
    overallPercentage: toPercentage(presentRecords, records.length),
    activeSessions: activeSessions.length,
  };
};

const getClassAttendanceSummary = ({ classes, students, records }) =>
  classes.map((classItem) => {
    const classRecords = getRecordsForClass(records, classItem._id);
    const presentRecords = classRecords.filter((record) => record.status === "Present").length;
    const markedDays = new Set(classRecords.map((record) => record.date)).size;

    return {
      classId: classItem._id,
      className: classItem.name,
      subject: classItem.subject,
      enrolledStudents: getStudentsForClass(students, classItem._id).length,
      totalRecords: classRecords.length,
      presentRecords,
      absentRecords: classRecords.length - presentRecords,
      markedDays,
      percentage: toPercentage(presentRecords, classRecords.length),
    };
  });

const getLowAttendanceStudents = ({ classes, students, records }) => {
  const result = [];

  classes.forEach((classItem) => {
    const classStudents = getStudentsForClass(students, classItem._id);

    classStudents.forEach((student) => {
      const studentRecords = getRecordsForStudentInClass(
        records,
        student._id,
        classItem._id
      );

      if (!studentRecords.length) return;

      const presentClasses = studentRecords.filter(
        (record) => record.status === "Present"
      ).length;
      const percentage = toPercentage(presentClasses, studentRecords.length);

      if (percentage < MIN_ATTENDANCE_PERCENTAGE) {
        result.push({
          studentId: student._id,
          name: student.name,
          rollNo: student.rollNo,
          className: classItem.name,
          subject: classItem.subject,
          totalClasses: studentRecords.length,
          presentClasses,
          absentClasses: studentRecords.length - presentClasses,
          percentage,
        });
      }
    });
  });

  return result.sort((a, b) => a.percentage - b.percentage);
};

const getStudentsWithoutAttendance = ({ classes, students, records }) => {
  const result = [];

  classes.forEach((classItem) => {
    getStudentsForClass(students, classItem._id).forEach((student) => {
      const studentRecords = getRecordsForStudentInClass(
        records,
        student._id,
        classItem._id
      );

      if (!studentRecords.length) {
        result.push({
          studentId: student._id,
          name: student.name,
          rollNo: student.rollNo,
          className: classItem.name,
          subject: classItem.subject,
        });
      }
    });
  });

  return result;
};

const getTeacherToolResult = async (toolName, teacherId) => {
  const data = await getTeacherData(teacherId);

  switch (toolName) {
    case "getTeacherOverview":
      return getTeacherOverview(data);

    case "getClassAttendanceSummary":
      return getClassAttendanceSummary(data);

    case "getLowAttendanceStudents":
      return getLowAttendanceStudents(data);

    case "getActiveSessions":
      return data.activeSessions.map((session) => ({
        sessionId: session._id,
        className: session.classId?.name,
        subject: session.classId?.subject,
        startedAt: session.startedAt,
      }));

    case "getStudentsWithoutAttendance":
      return getStudentsWithoutAttendance(data);

    default:
      return null;
  }
};

const formatTeacherReply = (toolName, result) => {
  if (toolName === "getTeacherOverview") {
    return [
      `You have ${result.totalClasses} class(es) and ${result.totalStudents} enrolled student(s).`,
      `Overall attendance: ${result.overallPercentage}% (${result.presentRecords}/${result.totalAttendanceRecords} present records).`,
      `Active sessions: ${result.activeSessions}.`,
    ].join("\n");
  }

  if (toolName === "getClassAttendanceSummary") {
    if (!result.length) return "No classes found yet.";

    return result
      .map(
        (item) =>
          `${item.className} (${item.subject}): ${item.percentage}% attendance, ${item.enrolledStudents} student(s), ${item.markedDays} marked day(s).`
      )
      .join("\n");
  }

  if (toolName === "getLowAttendanceStudents") {
    if (!result.length) {
      return "No students are below 75% in classes with attendance records.";
    }

    return result
      .slice(0, 8)
      .map(
        (item) =>
          `${item.name} (${item.rollNo}) - ${item.subject}: ${item.percentage}% (${item.presentClasses}/${item.totalClasses} present)`
      )
      .join("\n");
  }

  if (toolName === "getActiveSessions") {
    if (!result.length) return "No active attendance sessions right now.";

    return result
      .map((item) => `${item.className} (${item.subject}) has an active session.`)
      .join("\n");
  }

  if (toolName === "getStudentsWithoutAttendance") {
    if (!result.length) return "Every enrolled student has at least one attendance record.";

    return result
      .slice(0, 10)
      .map((item) => `${item.name} (${item.rollNo}) - ${item.subject}`)
      .join("\n");
  }

  return "I can help with class summaries, low-attendance students, active sessions, and missing attendance records.";
};

// ================= CONTROLLERS =================

exports.handleStudentAgent = async (req, res) => {
  try {
    if (!req.student) {
      return res.status(401).json({ error: "Unauthorized - student not found" });
    }

    const message = validateAgentRequest(req, res);
    if (!message) return;

    const tools = [
      createNoArgumentTool("getAttendance", "Get the student's overall attendance percentage"),
      createNoArgumentTool("checkEligibility", "Check whether the student is eligible for exams at 75%"),
      createNoArgumentTool("predictRisk", "Predict whether the student may fall below 75%"),
      createNoArgumentTool("getLowAttendanceSubjects", "List subjects where the student is below 75%"),
      createNoArgumentTool("getRequiredClassesPerSubject", "Show classes needed per subject to reach 75%"),
    ];

    const { toolName, fallbackText } = await runToolRouter({
      message,
      tools,
      systemInstruction: `
You are a student attendance assistant.
Use tools for attendance-related questions.
Map eligibility/exam questions to checkEligibility.
Map risk/safe/miss class questions to predictRisk.
Map weak/low/below 75 subjects to getLowAttendanceSubjects.
Map improve/classes needed/reach 75 questions to getRequiredClassesPerSubject.
Never guess attendance numbers.
Keep replies short.
`,
    });

    if (!toolName) {
      return res.json({
        reply:
          fallbackText ||
          "Ask me about attendance, eligibility, risk, low subjects, or classes needed.",
      });
    }

    const result = await getStudentToolResult(toolName, req.student._id);
    if (!result) return res.status(400).json({ error: "Unknown student tool requested" });

    return res.json({
      reply: formatStudentReply(toolName, result),
      data: result,
      role: "student",
    });
  } catch (err) {
    console.error("Student Agent Error:", err);
    return res.status(500).json({
      error: "Something went wrong in the student AI agent",
      details: err?.message,
    });
  }
};

exports.handleTeacherAgent = async (req, res) => {
  try {
    if (!req.teacher) {
      return res.status(401).json({ error: "Unauthorized - teacher not found" });
    }

    const message = validateAgentRequest(req, res);
    if (!message) return;

    const tools = [
      createNoArgumentTool("getTeacherOverview", "Summarize the teacher's classes, students, records, and overall attendance"),
      createNoArgumentTool("getClassAttendanceSummary", "Summarize attendance class by class"),
      createNoArgumentTool("getLowAttendanceStudents", "List students below 75 percent attendance"),
      createNoArgumentTool("getActiveSessions", "List active attendance sessions"),
      createNoArgumentTool("getStudentsWithoutAttendance", "List enrolled students with no attendance records yet"),
    ];

    const { toolName, fallbackText } = await runToolRouter({
      message,
      tools,
      systemInstruction: `
You are a teacher attendance assistant.
Use tools for class, student, attendance, session, and dashboard questions.
Map overview/dashboard/summary questions to getTeacherOverview.
Map class report/attendance by class questions to getClassAttendanceSummary.
Map low attendance/weak students/below 75/at risk questions to getLowAttendanceStudents.
Map active session/QR/open session questions to getActiveSessions.
Map missing/no attendance records questions to getStudentsWithoutAttendance.
Never expose students outside this teacher's classes.
Never guess numbers.
Keep replies short and useful.
`,
    });

    if (!toolName) {
      return res.json({
        reply:
          fallbackText ||
          "Ask me about class summaries, low-attendance students, active sessions, or missing attendance records.",
      });
    }

    const result = await getTeacherToolResult(toolName, req.teacher._id);
    if (!result) return res.status(400).json({ error: "Unknown teacher tool requested" });

    return res.json({
      reply: formatTeacherReply(toolName, result),
      data: result,
      role: "teacher",
    });
  } catch (err) {
    console.error("Teacher Agent Error:", err);
    return res.status(500).json({
      error: "Something went wrong in the teacher AI agent",
      details: err?.message,
    });
  }
};
