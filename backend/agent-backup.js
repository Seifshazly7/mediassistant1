const Groq = require("groq-sdk");

const {
  searchAppointments,
  getHospitalInfo
} = require("./tools");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

async function runAgent(message, history = []) {
  try {
    const messages = [
      {
        role: "system",
        content: `You are MediAssist, a healthcare educational and administrative AI Agent.

You can:
1. Search appointments using searchAppointments.
2. Get hospital information using getHospitalInfo.

Use tools when needed.
Never invent appointment information.
All hospital data is demo data.
Do not diagnose diseases or prescribe medication.
Recommend consulting a qualified healthcare professional for medical concerns.
Answer in the same language as the user.
Use conversation history to understand previous messages.`
      },
      ...history,
      {
        role: "user",
        content: message
      }
    ];

    const tools = [
      {
        type: "function",
        function: {
          name: "searchAppointments",
          description: "Search available appointments by medical department.",
          parameters: {
            type: "object",
            properties: {
              department: {
                type: "string"
              }
            },
            required: ["department"]
          }
        }
      },
      {
        type: "function",
        function: {
          name: "getHospitalInfo",
          description: "Get hospital information and departments.",
          parameters: {
            type: "object",
            properties: {},
            required: []
          }
        }
      }
    ];

    let response = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages,
      tools,
      tool_choice: "auto",
      temperature: 0.3
    });

    let assistantMessage = response.choices[0].message;

    if (assistantMessage.tool_calls) {
      messages.push(assistantMessage);

      for (const toolCall of assistantMessage.tool_calls) {
        const functionName = toolCall.function.name;
        const args = JSON.parse(toolCall.function.arguments);

        let result;

        if (functionName === "searchAppointments") {
          result = searchAppointments(args.department);
        } else if (functionName === "getHospitalInfo") {
          result = getHospitalInfo();
        } else {
          result = { error: "Unknown tool" };
        }

        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(result)
        });
      }

      response = await groq.chat.completions.create({
        model: "openai/gpt-oss-120b",
        messages,
        temperature: 0.3
      });

      return response.choices[0].message.content;
    }

    return assistantMessage.content;

  } catch (error) {
    console.error("Groq Agent Error:", error.message);
    throw error;
  }
}

module.exports = { runAgent };