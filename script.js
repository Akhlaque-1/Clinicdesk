// DOM Elements
const form = document.getElementById("appointmentForm");
const table = document.getElementById("appointmentTable");
const filterDoctor = document.getElementById("filterDoctor");
const searchPatient = document.getElementById("searchPatient");
const totalCount = document.getElementById("totalCount");
const todayCount = document.getElementById("todayCount");
const printBtn = document.getElementById("printBtn");

const patientInput = document.getElementById("patientName");
const doctorSelect = document.getElementById("doctor");
const dateInput = document.getElementById("date");
const timeSelect = document.getElementById("time");

let newAppointment = null;
let appointments = JSON.parse(localStorage.getItem("appointments")) || [];

// Save to localStorage
function saveData() {
  localStorage.setItem("appointments", JSON.stringify(appointments));
}

// Dashboard update
function updateDashboard() {
  totalCount.innerText = appointments.length;
  const today = new Date().toISOString().split("T")[0];
  todayCount.innerText = appointments.filter(a => a.date === today).length;
}

// Status badge
function getStatusBadge(status) {
  switch(status) {
    case "Pending": return '<span class="badge bg-warning text-dark">Pending</span>';
    case "Completed": return '<span class="badge bg-success">Completed</span>';
    case "Confirmed": return '<span class="badge bg-primary">Confirmed</span>';
    default: return status;
  }
}

// Disable booked time slots
function disableTimeOptions() {
  const options = timeSelect.querySelectorAll("option");
  options.forEach(opt => opt.disabled = false);

  appointments.forEach(a => {
    if(a.date === dateInput.value && a.doctor === doctorSelect.value) {
      const option = Array.from(options).find(o => o.value === a.time);
      if(option) option.disabled = true;
    }
  });
}

// Render table
function renderTable() {
  table.innerHTML = "";
  let filtered = appointments;

  // Filter by doctor
  if(filterDoctor.value !== "all") {
    filtered = filtered.filter(a => a.doctor === filterDoctor.value);
  }

  // Filter by patient search
  const searchText = searchPatient.value.toLowerCase();
  if(searchText) {
    filtered = filtered.filter(a => a.patient.toLowerCase().includes(searchText));
  }

  filtered.forEach((a, index) => {
    table.innerHTML += `
      <tr>
        <td>${index + 1}</td>
        <td>${a.patient}</td>
        <td>${a.doctor}</td>
        <td>${a.date}</td>
        <td>${a.time}</td>
        <td>${getStatusBadge(a.status)}</td>
        <td>
          <button class="btn btn-sm btn-danger" onclick="cancelAppointment(${a.id})">Cancel</button>
        </td>
      </tr>
    `;
  });

  disableTimeOptions();
  updateDashboard();
}

// Add appointment (with modal)
form.addEventListener("submit", e => {
  e.preventDefault();

  const patient = patientInput.value.trim();
  const doctor = doctorSelect.value;
  const date = dateInput.value;
  const time = timeSelect.value;

  if(!patient || !doctor || !date || !time) {
    alert("Please fill all fields");
    return;
  }

  const exists = appointments.some(a => a.doctor === doctor && a.date === date && a.time === time);
  if(exists) {
    alert("❌ This slot is already booked!");
    return;
  }

  newAppointment = {
    id: Date.now(),
    patient,
    doctor,
    date,
    time,
    status: "Confirmed"
  };

  const modal = new bootstrap.Modal(document.getElementById('confirmModal'));
  modal.show();
});

document.getElementById("confirmBtn").addEventListener("click", () => {
  appointments.push(newAppointment);
  saveData();
  renderTable();
  form.reset();
  const modal = bootstrap.Modal.getInstance(document.getElementById('confirmModal'));
  modal.hide();
});

// Cancel appointment
function cancelAppointment(id) {
  if(!confirm("Cancel this appointment?")) return;
  appointments = appointments.filter(a => a.id !== id);
  saveData();
  renderTable();
}

// Print / Export
printBtn.addEventListener("click", () => {
  const printContent = document.querySelector(".table-responsive").innerHTML;
  const newWin = window.open("");
  newWin.document.write("<html><head><title>Appointments</title>");
  newWin.document.write('<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">');
  newWin.document.write("</head><body>");
  newWin.document.write(printContent);
  newWin.document.write("</body></html>");
  newWin.document.close();
  newWin.print();
});

// Filters
filterDoctor.addEventListener("change", renderTable);
searchPatient.addEventListener("input", renderTable);
dateInput.addEventListener("change", disableTimeOptions);
doctorSelect.addEventListener("change", disableTimeOptions);

// Initial load
renderTable();
