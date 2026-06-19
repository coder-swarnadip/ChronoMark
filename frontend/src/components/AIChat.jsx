import { useState, useEffect } from "react";
import { sendMessageToAI } from "../api/AIChatApi";
import { FiMessageCircle, FiSend, FiX } from "react-icons/fi";

const chatConfig = {
  student: {
    title: "Student AI Assistant",
    greeting: "Hi. Ask me about your attendance, eligibility, risk, or weak subjects.",
    placeholder: "Ask about your attendance...",
    quickActions: [
      { label: "Eligibility", prompt: "Am I eligible for exams?" },
      { label: "Weak Subjects", prompt: "Which subjects are below 75%?" },
      { label: "Improve", prompt: "How many classes do I need to attend?" },
    ],
  },
  teacher: {
    title: "Teacher AI Assistant",
    greeting: "Hi. Ask me for class summaries, low-attendance students, or active sessions.",
    placeholder: "Ask about your classes...",
    quickActions: [
      { label: "Overview", prompt: "Give me my attendance overview" },
      { label: "Class Summary", prompt: "Show attendance summary by class" },
      { label: "Low Students", prompt: "Which students are below 75%?" },
      { label: "Sessions", prompt: "Which sessions are active?" },
    ],
  },
};

export default function AIChat({ role = "student", student, teacher, classes = [] }) {
  const mode = role === "teacher" ? "teacher" : "student";
  const config = chatConfig[mode];
  const [messages, setMessages] = useState([{ role: "bot", text: config.greeting }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const nextMessages = [{ role: "bot", text: config.greeting }];

    if (mode === "student" && student) {
      const lowSubjects = student.classes?.filter(cls => {
        const percent =
          cls.attendance.totalClasses === 0
            ? 0
            : (cls.attendance.attendedClasses / cls.attendance.totalClasses) * 100;

        return percent < 75;
      });

      if (lowSubjects?.length > 0) {
        nextMessages.push({
          role: "bot",
          text: `Low attendance: ${lowSubjects.map(s => s.subject).join(", ")}`
        });
      }
    }

    if (mode === "teacher" && teacher) {
      nextMessages.push({
        role: "bot",
        text: `Ready for ${classes.length} class(es).`
      });
    }

    setMessages(nextMessages);
  }, [mode, student, teacher, classes.length, config.greeting]);

  const handleSend = async () => {
    const outgoing = input.trim();
    if (!outgoing || loading) return;

    const userMessage = { role: "user", text: outgoing };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const reply = await sendMessageToAI(
        outgoing,
        { student, teacher, classes },
        mode
      );

      setMessages(prev => [
        ...prev,
        { role: "bot", text: reply }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-4 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg transition hover:bg-indigo-700 sm:bottom-5 sm:right-5"
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
      >
        {open ? <FiX size={22} /> : <FiMessageCircle size={22} />}
      </button>

      {open && (
        <div className="fixed inset-x-3 bottom-20 z-50 flex h-[min(560px,calc(100dvh-112px))] flex-col overflow-hidden rounded-lg border border-slate-800/10 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.22)] sm:inset-x-auto sm:bottom-20 sm:right-5 sm:h-[460px] sm:w-[340px]">
          <div className="flex items-center justify-between bg-slate-950 px-4 py-3 text-white">
            <div>
              <p className="text-sm font-semibold">{config.title}</p>
              <p className="text-xs text-slate-300">{mode === "teacher" ? "Teacher mode" : "Student mode"}</p>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto border-b border-slate-100 bg-white px-3 py-3 sm:flex-wrap sm:overflow-visible">
            {config.quickActions.map(action => (
              <button
                key={action.label}
                onClick={() => setInput(action.prompt)}
                className="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              >
                {action.label}
              </button>
            ))}
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/80 px-3 py-4">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <span
                  className={`max-w-[88%] whitespace-pre-line break-words rounded-lg px-3 py-2 text-sm leading-6 sm:max-w-[82%] ${
                    msg.role === "user"
                      ? "bg-slate-950 text-white"
                      : "border border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  {msg.text}
                </span>
              </div>
            ))}

            {loading && (
              <p className="text-sm italic text-slate-500">Typing...</p>
            )}
          </div>

          <div className="flex border-t border-slate-200 bg-white p-3">
            <input
              className="min-w-0 flex-1 rounded-l-lg border border-r-0 border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={config.placeholder}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />

            <button
              onClick={handleSend}
              disabled={loading}
              className="inline-flex items-center justify-center rounded-r-lg bg-slate-950 px-3 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              aria-label="Send message"
            >
              <FiSend size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
