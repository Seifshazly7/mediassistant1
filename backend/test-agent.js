
const path = require("path");

require("dotenv").config({
    path: path.resolve(__dirname, "../.env")
});

const { runAgent, closeMCP } = require("./agent");

async function main() {
    try {
        if (!process.env.GROQ_API_KEY) {
            throw new Error("GROQ_API_KEY is missing from .env");
        }

        console.log("Testing MediAssist Agent...");
        console.log("Connecting Groq with MCP Server...\n");

        const response = await runAgent(
            "Search for doctors in the Cardiology department."
        );

        console.log("\nAgent Response:");
        console.log(response);

        console.log("\nAgent test completed!");

    } catch (error) {
        console.error("Test Error:", error.message);
        process.exitCode = 1;
    } finally {
        await closeMCP();
    }
}

main();
