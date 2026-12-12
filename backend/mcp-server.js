
const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { z } = require("zod");

// Create MCP Server
const server = new McpServer({
    name: "mediassist-mcp-server",
    version: "1.0.0"
});

// Demo hospital doctors
const doctors = [
    {
        id: "D1",
        name: "Dr. Ahmed",
        department: "Cardiology"
    },
    {
        id: "D2",
        name: "Dr. Sara",
        department: "Dermatology"
    },
    {
        id: "D3",
        name: "Dr. Mohamed",
        department: "Neurology"
    }
];

// Demo appointments
const appointments = [
    { doctorId: "D1", date: "2026-12-15", time: "10:00 AM", booked: false },
    { doctorId: "D1", date: "2026-12-15", time: "11:00 AM", booked: false },
    { doctorId: "D2", date: "2026-12-15", time: "12:00 PM", booked: false },
    { doctorId: "D3", date: "2026-12-16", time: "09:00 AM", booked: false }
];

// Store bookings in memory
const bookings = [];

let bookingCounter = 1;


// TOOL 1: Search Doctors
server.tool(
    "searchDoctors",
    "Search for doctors by department",
    {
        department: z.string()
    },
    async ({ department }) => {

        const results = department.trim()
            ? doctors.filter(d =>
                d.department.toLowerCase().includes(department.trim().toLowerCase())
              )
            : doctors;

        return {
            content: [{
                type: "text",
                text: JSON.stringify(results, null, 2)
            }]
        };
    }
);


// TOOL 2: Check Availability
server.tool(
    "checkAvailability",
    "Check available appointments for a doctor",
    {
        doctorId: z.string(),
        date: z.string()
    },
    async ({ doctorId, date }) => {

        const available = appointments.filter(
            a => a.doctorId === doctorId &&
                 a.date === date &&
                 !a.booked
        );

        return {
            content: [{
                type: "text",
                text: JSON.stringify(available, null, 2)
            }]
        };
    }
);


// TOOL 3: Book Appointment
server.tool(
    "bookAppointment",
    "Book an available doctor appointment",
    {
        patientName: z.string().min(1),
        doctorId: z.string(),
        date: z.string(),
        time: z.string()
    },
    async ({ patientName, doctorId, date, time }) => {

        const slot = appointments.find(
            a => a.doctorId === doctorId &&
                 a.date === date &&
                 a.time === time &&
                 !a.booked
        );

        if (!slot) {
            return {
                content: [{
                    type: "text",
                    text: "This appointment is not available."
                }],
                isError: true
            };
        }

        slot.booked = true;

        const booking = {
            bookingId: bookingCounter++,
            patientName,
            doctorId,
            date,
            time,
            status: "Confirmed"
        };

        bookings.push(booking);

        return {
            content: [{
                type: "text",
                text: JSON.stringify(booking, null, 2)
            }]
        };
    }
);


// TOOL 4: Get Bookings
// Use empty string to get all bookings
server.tool(
    "getBookings",
    "Get all bookings or search bookings by patient name. Use an empty string to get all bookings.",
    {
        patientName: z.string()
    },
    async ({ patientName }) => {

        const results = patientName.trim()
            ? bookings.filter(b =>
                b.patientName.toLowerCase().includes(patientName.trim().toLowerCase())
              )
            : bookings;

        return {
            content: [{
                type: "text",
                text: JSON.stringify(results, null, 2)
            }]
        };
    }
);


// TOOL 5: Cancel Appointment
server.tool(
    "cancelAppointment",
    "Cancel an existing appointment using its booking ID",
    {
        bookingId: z.number().int().positive()
    },
    async ({ bookingId }) => {

        const booking = bookings.find(
            b => b.bookingId === bookingId &&
                 b.status === "Confirmed"
        );

        if (!booking) {
            return {
                content: [{
                    type: "text",
                    text: "Booking not found or already cancelled."
                }],
                isError: true
            };
        }

        // Update booking status
        booking.status = "Cancelled";

        // Make appointment available again
        const slot = appointments.find(
            a => a.doctorId === booking.doctorId &&
                 a.date === booking.date &&
                 a.time === booking.time
        );

        if (slot) {
            slot.booked = false;
        }

        return {
            content: [{
                type: "text",
                text: JSON.stringify({
                    message: "Appointment cancelled successfully",
                    booking
                }, null, 2)
            }]
        };
    }
);


// Start MCP Server
async function main() {

    const transport = new StdioServerTransport();

    await server.connect(transport);

}

main().catch(error => {
    console.error("MCP Server Error:", error);
    process.exit(1);
});
