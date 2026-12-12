
const path = require("path");
const dotenv = require("dotenv");

// Load environment variables
const envPath = path.join(__dirname, ".env");
dotenv.config({ path: envPath });

// Groq SDK
const Groq = require("groq-sdk");

// MCP SDK
const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const {
    StdioClientTransport,
} = require("@modelcontextprotocol/sdk/client/stdio.js");

// Check API Key
if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is missing. Check backend/.env");
}

// Initialize Groq
const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY.trim(),
});

let mcpClient = null;
let connectingPromise = null;

// Connect to MCP Server
async function connectMCP() {

    if (mcpClient) return mcpClient;
    if (connectingPromise) return connectingPromise;

    connectingPromise = (async () => {

        const client = new Client({
            name: "mediassist-agent",
            version: "1.0.0",
        });

        const transport = new StdioClientTransport({
            command: process.execPath,
            args: [path.join(__dirname, "mcp-server.js")],
        });

        await client.connect(transport);

        mcpClient = client;

        console.log("Connected to MediAssist MCP Server");

        return client;
    })();

    try {
        return await connectingPromise;
    } finally {
        connectingPromise = null;
    }
}

// Get MCP Tools
async function getMCPTools(client) {

    const result = await client.listTools();

    return result.tools.map(tool => ({
        type: "function",
        function: {
            name: tool.name,
            description: tool.description || "",
            parameters: tool.inputSchema || {
                type: "object",
                properties: {},
            },
        },
    }));
}

// Run AI Agent
async function runAgent(message, history = []) {

    try {

        const client = await connectMCP();

        const tools = await getMCPTools(client);

        const systemMessage = {
            role: "system",
            content: `
You are MediAssist, a healthcare educational and administrative AI Agent.

Your available MCP tools are:

1. searchDoctors:
Search for doctors by department.

2. checkAvailability:
Check available appointments for a doctor.

3. bookAppointment:
Book an available appointment for a patient.

4. getBookings:
Retrieve all bookings or search by patient name.
If the user asks for all bookings, always pass an empty string "" as patientName.
Never pass null.

5. cancelAppointment:
Cancel an existing appointment using its booking ID.

Rules:

- Use MCP tools whenever needed.
- Automatically select the correct tool based on the user's request.
- You may call multiple tools when necessary.
- Always use the actual results returned by MCP.
- Never invent doctors, bookings, or appointment information.
- Never claim a booking or cancellation succeeded unless the tool confirms it.
- All hospital data are demo data.
- Do not diagnose diseases or prescribe medication.
- Recommend consulting a qualified healthcare professional for medical concerns.
- Answer in the same language as the user.
- Use conversation history to understand previous messages.
- If required information is missing, ask the user for it.
- For booking, make sure you have patient name, doctor, date, and time.
- For cancellation, make sure you have the booking ID.
`
        };

        const messages = [
            systemMessage,
            ...history,
            {
                role: "user",
                content: message,
            },
        ];

        // Maximum tool execution rounds
        const MAX_ROUNDS = 5;

        for (let round = 0; round < MAX_ROUNDS; round++) {

            const response = await groq.chat.completions.create({
                model: "openai/gpt-oss-120b",
                messages,
                tools,
                tool_choice: "auto",
                temperature: 0.3,
            });

            const assistantMessage = response.choices[0].message;

            // If no tool calls, return final AI response
            if (!assistantMessage.tool_calls?.length) {
                return assistantMessage.content || "I couldn't generate a response.";
            }

            // Add assistant tool call message
            messages.push(assistantMessage);

            // Execute MCP tools
            for (const toolCall of assistantMessage.tool_calls) {

                const functionName = toolCall.function.name;

                const args = JSON.parse(
                    toolCall.function.arguments || "{}"
                );

                console.log("Calling MCP Tool:", functionName);
                console.log("Tool Arguments:", args);

                const result = await client.callTool({
                    name: functionName,
                    arguments: args,
                });

                console.log("MCP Tool Result:", JSON.stringify(result));

                // Send tool result back to Groq
                messages.push({
                    role: "tool",
                    tool_call_id: toolCall.id,
                    content: JSON.stringify(result),
                });
            }

            // Continue the loop so Groq can process
            // tool results or call another tool.
        }

        return "The agent reached its maximum tool execution limit. Please try again.";

    } catch (error) {

        console.error("Groq Agent Error:", error.message);

        throw error;
    }
}

// Close MCP Connection
async function closeMCP() {

    if (mcpClient) {

        await mcpClient.close();

        mcpClient = null;
    }

    connectingPromise = null;
}

// Export functions
module.exports = {
    runAgent,
    closeMCP,
};
