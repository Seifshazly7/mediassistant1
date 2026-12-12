
// Demo hospital data
const appointments = [
  {
    id: 1,
    department: "Cardiology",
    doctor: "Dr. Ahmed",
    date: "2026-12-15",
    time: "10:00 AM",
    available: true
  },
  {
    id: 2,
    department: "Dermatology",
    doctor: "Dr. Sara",
    date: "2026-12-15",
    time: "12:00 PM",
    available: true
  },
  {
    id: 3,
    department: "Pediatrics",
    doctor: "Dr. Mohamed",
    date: "2026-12-16",
    time: "11:00 AM",
    available: true
  }
];

// Tool 1: Search appointments
function searchAppointments(department) {
  return appointments.filter(appointment =>
    appointment.department.toLowerCase().includes(
      department.toLowerCase()
    ) && appointment.available
  );
}

// Tool 2: Get hospital information
function getHospitalInfo() {
  return {
    name: "MediAssist Demo Hospital",
    departments: [
      "Cardiology",
      "Dermatology",
      "Pediatrics"
    ],
    workingHours: "9:00 AM - 5:00 PM"
  };
}

module.exports = {
  searchAppointments,
  getHospitalInfo
};
