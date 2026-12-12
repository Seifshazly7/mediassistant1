
import { useState } from "react";
import "./App.css";

// Create or retrieve a unique Session ID
const getSessionId = () => {
  let sessionId = localStorage.getItem("mediassist_session_id");

  if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem("mediassist_session_id", sessionId);
  }

  return sessionId;
};

function App() {
  const [sessionId] = useState(getSessionId);

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! I'm MediAssist, your Healthcare AI Agent. How can I help you today?"
    }
  ]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMessage = message;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: userMessage }
    ]);

    setMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: userMessage,
          sessionId: sessionId
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Request failed");
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.reply }
      ]);

    } catch (error) {
      console.error(error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Sorry, I couldn't connect to the AI Agent."
        }
      ]);
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>✚ MediAssist</h2>
        <p className="side-label">MAIN MENU</p>

        <div className="menu active">▦ Dashboard</div>
        <div className="menu">◉ AI Assistant</div>
        <div className="menu">▣ Appointments</div>
        <div className="menu">♧ Patients</div>
        <div className="menu">⚙ Settings</div>

        <div className="sidebar-bottom">
          <span className="online-dot"></span>
          AI Agent Online
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h2>Healthcare Dashboard</h2>
            <p>Welcome to MediAssist</p>
          </div>
          <div className="profile">Admin</div>
        </header>

        <section className="welcome">
          <div>
            <h1>Your Healthcare AI Assistant</h1>
            <p>
              Manage appointments and access healthcare
              information with your intelligent AI Agent.
            </p>
          </div>
          <div className="welcome-icon">✚</div>
        </section>

        <section className="stats">
          <div className="stat-card">
            <span>Total Patients</span>
            <h2>1,248</h2>
            <small>Registered patients</small>
          </div>

          <div className="stat-card">
            <span>Appointments</span>
            <h2>86</h2>
            <small>Scheduled appointments</small>
          </div>

          <div className="stat-card">
            <span>Available Doctors</span>
            <h2>24</h2>
            <small>Across all departments</small>
          </div>
        </section>

        <section className="content">
          <div className="chat-card">
            <div className="chat-header">
              <div>
                <h3>✚ MediAssist AI</h3>
                <small>Healthcare Intelligent Agent</small>
              </div>
              <span className="status">● Online</span>
            </div>

            <div className="chat-messages">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`message ${msg.role}`}
                >
                  <strong>
                    {msg.role === "assistant" ? "MediAssist" : "You"}
                  </strong>
                  <p>{msg.text}</p>
                </div>
              ))}
            </div>

            <div className="chat-input">
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") sendMessage();
                }}
                placeholder="Ask MediAssist anything..."
              />
              <button onClick={sendMessage}>Send ➤</button>
            </div>
          </div>

          <div className="activity-card">
            <h3>Agent Capabilities</h3>

            <div className="activity">
              <span>◉</span>
              <div>
                <strong>Appointment Management</strong>
                <p>Search and manage bookings</p>
              </div>
            </div>

            <div className="activity">
              <span>⌘</span>
              <div>
                <strong>Smart Tools</strong>
                <p>Execute healthcare tasks</p>
              </div>
            </div>

            <div className="activity">
              <span>◷</span>
              <div>
                <strong>Memory</strong>
                <p>Remember conversation context</p>
              </div>
            </div>

            <div className="activity">
              <span>✧</span>
              <div>
                <strong>MCP Integration</strong>
                <p>Connect external tools</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
