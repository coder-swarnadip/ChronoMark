import { apiPath } from "./baseUrl";

export const sendMessageToAI = async (message, context, role = "student") => {
  try {
    const isTeacher = role === "teacher";
    const endpoint = isTeacher ? "/api/agent/teacher" : "/api/agent/student";

    const res = await fetch(apiPath(endpoint), {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "include",
      body: JSON.stringify({ message, context, role })
    });

    const text = await res.text();

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }

    if (!res.ok) {
      console.error("AI backend error:", data);
      return data.details || data.error || data.message || "AI request failed";
    }

    return data.reply || "No reply from AI";

  } catch (err) {
    console.error("AI connection error:", err);
    return "Error connecting to AI";
  }
};
