
const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const { StdioClientTransport } = require("@modelcontextprotocol/sdk/client/stdio.js");
const path = require("path");

async function main() {
    const client = new Client({
        name: "mediassist-test-client",
        version: "1.0.0"
    });

    const transport = new StdioClientTransport({
        command: process.execPath,
        args: [path.join(__dirname, "mcp-server.js")]
    });

    try {
        console.log("Connecting to MCP Server...");

        await client.connect(transport);

        console.log("\nConnected successfully!");

        // List available tools
        const tools = await client.listTools();

        console.log("\nAvailable MCP Tools:");

        tools.tools.forEach(tool => {
            console.log("-", tool.name);
        });

        // Test searching doctors
        console.log("\nTesting searchDoctors...");

        const result = await client.callTool({
            name: "searchDoctors",
            arguments: {
                department: "Cardiology"
            }
        });

        console.log("\nSearch Result:");
        console.log(result.content);

        // Test checking availability
        console.log("\nTesting checkAvailability...");

        const availability = await client.callTool({
            name: "checkAvailability",
            arguments: {
                doctorId: "D1",
                date: "2026-12-15"
            }
        });

        console.log("\nAvailability Result:");
        console.log(availability.content);

        console.log("\nMCP TEST COMPLETED SUCCESSFULLY!");

    } catch (error) {
        console.error("\nMCP Test Error:", error);
    } finally {
        await client.close();
    }
}

main();
