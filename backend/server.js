
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { runAgent } = require("./agent");

const {
  addMessage,
  getHistory
} = require("./memory");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "MediAssist Backend is running!"
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    // Validate message
    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Message is required"
      });
    }

    // Validate session ID
    if (!sessionId || typeof sessionId !== "string") {
      return res.status(400).json({
        error: "Session ID is required"
      });
    }

    // Get conversation history for this session
    const history = getHistory(sessionId);

    // Run AI Agent with session history
    const reply = await runAgent(message, history);

    // Save conversation messages
    addMessage(sessionId, "user", message);
    addMessage(sessionId, "assistant", reply);

    res.json({
      reply,
      sessionId
    });

  } catch (error) {
    console.error("MediAssist Error:", error.message);

    res.status(500).json({
      error: "Failed to get response from Groq API"
    });
  }
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`MediAssist server running on port ${PORT}`);
});
