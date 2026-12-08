const STORAGE_KEY = "mhc_appointment_system_demo_v1";

const DEFAULT_STATE = {
  patients: [
    { id: 1, full_name: "Elena Reyes", birth_date: "1994-05-14", sex: "Female", contact_number: "09175550101", address: "Brgy. Poblacion" },
    { id: 2, full_name: "Marco Cruz", birth_date: "1988-11-02", sex: "Male", contact_number: "09185550102", address: "Brgy. San Isidro" }
  ],
  appointments: [
    { id: 101, patient_id: 1, appointment_date: "2026-12-09", time_slot: "09:00", service_type: "General Checkup", status: "Scheduled" },
    { id: 102, patient_id: 2, appointment_date: "2026-12-09", time_slot: "10:00", service_type: "Immunization / Vaccination", status: "Waiting" }
  ],
  medicines: [
    { id: 1, name: "Paracetamol 500mg", unit: "tablet", stock_qty: 120, reorder_level: 30 },
    { id: 2, name: "Amoxicillin 250mg", unit: "capsule", stock_qty: 18, reorder_level: 25 },
    { id: 3, name: "Oral Rehydration Salts", unit: "sachet", stock_qty: 45, reorder_level: 15 }
  ],
  dispensedCount: 0
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    return JSON.parse(raw);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let state = loadState();

function showBanner(message, type = "success") {
  const banner = document.getElementById("feedback-banner");
  banner.textContent = message;
  banner.className = `banner ${type}`;
}

function nextQueueStatus(current) {
  const transitions = {
    Scheduled: "Waiting",
    Waiting: "In Consultation",
    "In Consultation": "Completed"
  };
  return transitions[current] || null;
}

function renderStats() {
  document.getElementById("stat-patients").textContent = state.patients.length;
  document.getElementById("stat-appointments").textContent = state.appointments.length;
  document.getElementById("stat-dispensed").textContent = state.dispensedCount;
  const lowCount = state.medicines.filter((m) => m.stock_qty <= m.reorder_level).length;
  document.getElementById("stat-low-stock").textContent = lowCount;
}

function renderPatientSelect() {
  const select = document.getElementById("appt-patient");
  select.innerHTML = state.patients
    .map((p) => `<option value="${p.id}">#${p.id} - ${p.full_name}</option>`)
    .join("");
}

function renderQueue() {
  const query = document.getElementById("search-input").value.trim().toLowerCase();
  const tbody = document.getElementById("queue-tbody");

  const filtered = state.appointments.filter((appt) => {
    const patient = state.patients.find((p) => p.id === appt.patient_id);
    const name = patient ? patient.full_name.toLowerCase() : "";
    return !query || name.includes(query) || String(appt.patient_id).includes(query) || String(appt.id).includes(query);
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="muted">No matching appointments or patients found.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map((appt) => {
      const patient = state.patients.find((p) => p.id === appt.patient_id);
      const nextStatus = nextQueueStatus(appt.status);
      const pillClass = appt.status.toLowerCase().replaceAll(" ", "-");
      const actionBtn = nextStatus
        ? `<button type="button" class="btn btn-secondary btn-sm" data-action="advance" data-id="${appt.id}">Mark ${nextStatus}</button>`
        : `<span class="muted">Done</span>`;

      return `
        <tr>
          <td><strong>${patient ? patient.full_name : "Unknown"}</strong><br><span class="muted">ID #${appt.patient_id}</span></td>
          <td>${appt.appointment_date}<br><span class="muted">${appt.time_slot}</span></td>
          <td>${appt.service_type}</td>
          <td><span class="pill ${pillClass}">${appt.status}</span></td>
          <td>${actionBtn}</td>
        </tr>
      `;
    })
    .join("");
}

function renderInventory() {
  const select = document.getElementById("dispense-med");
  select.innerHTML = state.medicines
    .map((m) => `<option value="${m.id}">${m.name} (${m.stock_qty} ${m.unit}s)</option>`)
    .join("");

  const tbody = document.getElementById("inventory-tbody");
  tbody.innerHTML = state.medicines
    .map((m) => {
      const isLow = m.stock_qty <= m.reorder_level;
      return `
        <tr>
          <td><strong>${m.name}</strong></td>
          <td>${m.unit}</td>
          <td>${m.stock_qty}</td>
          <td><span class="pill ${isLow ? "low" : "ok"}">${isLow ? "Low Stock" : "Normal"}</span></td>
        </tr>
      `;
    })
    .join("");
}

function renderAll() {
  renderStats();
  renderPatientSelect();
  renderQueue();
  renderInventory();
}

document.getElementById("patient-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const full_name = document.getElementById("patient-name").value.trim();
  const birth_date = document.getElementById("patient-dob").value;
  const sex = document.getElementById("patient-sex").value;
  const contact_number = document.getElementById("patient-contact").value.trim();
  const address = document.getElementById("patient-address").value.trim();

  if (full_name.length < 2 || !birth_date || !sex || contact_number.length < 7 || address.length < 5) {
    showBanner("Please complete all required patient fields with valid values.", "error");
    return;
  }

  const nextId = state.patients.reduce((max, p) => Math.max(max, p.id), 0) + 1;
  state.patients.push({ id: nextId, full_name, birth_date, sex, contact_number, address });
  saveState(state);
  e.target.reset();
  renderAll();
  showBanner(`Registered patient #${nextId} (${full_name}).`, "success");
});

document.getElementById("appointment-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const patient_id = Number(document.getElementById("appt-patient").value);
  const appointment_date = document.getElementById("appt-date").value;
  const time_slot = document.getElementById("appt-slot").value;
  const service_type = document.getElementById("appt-service").value;

  if (!patient_id || !appointment_date || !time_slot || !service_type) {
    showBanner("Please select a patient, date, time slot, and service type.", "error");
    return;
  }

  const conflict = state.appointments.some(
    (a) => a.appointment_date === appointment_date && a.time_slot === time_slot && a.status !== "Cancelled"
  );
  if (conflict) {
    showBanner(`Time slot ${time_slot} on ${appointment_date} is already booked.`, "error");
    return;
  }

  const nextId = state.appointments.reduce((max, a) => Math.max(max, a.id), 100) + 1;
  state.appointments.push({ id: nextId, patient_id, appointment_date, time_slot, service_type, status: "Scheduled" });
  saveState(state);
  renderAll();
  showBanner(`Appointment #${nextId} scheduled for ${appointment_date} at ${time_slot}.`, "success");
});

document.getElementById("queue-tbody").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action='advance']");
  if (!btn) return;
  const apptId = Number(btn.dataset.id);
  const appt = state.appointments.find((a) => a.id === apptId);
  if (!appt) return;
  const nextStatus = nextQueueStatus(appt.status);
  if (!nextStatus) return;
  appt.status = nextStatus;
  saveState(state);
  renderAll();
  showBanner(`Appointment #${appt.id} updated to ${nextStatus}.`, "success");
});

document.getElementById("dispense-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const medId = Number(document.getElementById("dispense-med").value);
  const qty = Number(document.getElementById("dispense-qty").value);
  const med = state.medicines.find((m) => m.id === medId);

  if (!med || !Number.isInteger(qty) || qty <= 0) {
    showBanner("Enter a valid positive integer quantity to dispense.", "error");
    return;
  }
  if (qty > med.stock_qty) {
    showBanner(`Insufficient stock for ${med.name} (available: ${med.stock_qty}).`, "error");
    return;
  }

  med.stock_qty -= qty;
  state.dispensedCount += qty;
  saveState(state);
  renderAll();
  showBanner(`Dispensed ${qty} ${med.unit}(s) of ${med.name}.`, "success");
});

document.getElementById("search-input").addEventListener("input", renderQueue);

document.getElementById("reset-demo-btn").addEventListener("click", () => {
  state = structuredClone(DEFAULT_STATE);
  saveState(state);
  renderAll();
  showBanner("Sample clinic data restored.", "success");
});

renderAll();
