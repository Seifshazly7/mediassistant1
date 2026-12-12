
const fs = require("fs");
const path = require("path");

const memoryFile = path.join(__dirname, "memory.json");

// Load memory
function loadMemory() {
  if (!fs.existsSync(memoryFile)) {
    fs.writeFileSync(memoryFile, JSON.stringify({}));
  }

  try {
    return JSON.parse(
      fs.readFileSync(memoryFile, "utf8")
    );
  } catch (error) {
    console.error("Memory loading error:", error);
    return {};
  }
}

// Save memory
function saveMemory(memory) {
  fs.writeFileSync(
    memoryFile,
    JSON.stringify(memory, null, 2)
  );
}

// Add conversation message
function addMessage(sessionId, role, content) {
  if (!sessionId) {
    throw new Error("Session ID is required");
  }

  const memory = loadMemory();

  if (!memory[sessionId]) {
    memory[sessionId] = [];
  }

  memory[sessionId].push({
    role,
    content
  });

  // Keep last 20 messages per session
  memory[sessionId] = memory[sessionId].slice(-20);

  saveMemory(memory);
}

// Get conversation history
function getHistory(sessionId) {
  if (!sessionId) {
    return [];
  }

  const memory = loadMemory();

  return memory[sessionId] || [];
}

module.exports = {
  addMessage,
  getHistory
};
