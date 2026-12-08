export const QUEUE_FLOW = {
  "Scheduled": "Waiting",
  "Waiting": "In Consultation",
  "In Consultation": "Completed",
  "Completed": null
};

export function nextQueueStatus(currentStatus) {
  return Object.prototype.hasOwnProperty.call(QUEUE_FLOW, currentStatus)
    ? QUEUE_FLOW[currentStatus]
    : null;
}

export function validateDispenseInput(med, qty) {
  if (!med || !Number.isInteger(qty) || qty <= 0) {
    return { valid: false, error: "Enter a valid positive integer quantity to dispense." };
  }
  if (qty > med.stock_qty) {
    return {
      valid: false,
      error: `Insufficient stock for ${med.name} (available: ${med.stock_qty}).`
    };
  }
  return { valid: true, error: null };
}

export function computeWaitMinutes(waitingAheadCount, avgConsultMinutes = 12) {
  const safeAhead = Math.max(0, Number(waitingAheadCount) || 0);
  const safeAvg = Math.max(1, Number(avgConsultMinutes) || 12);
  return safeAhead * safeAvg;
}

export function buildSeedData() {
  return {
    patients: [
      { id: 1, full_name: "Elena Reyes", birth_date: "1994-05-14", sex: "Female", contact_number: "09175550101", address: "Brgy. Poblacion" },
      { id: 2, full_name: "Marco Cruz", birth_date: "1988-11-02", sex: "Male", contact_number: "09185550102", address: "Brgy. San Isidro" },
      { id: 3, full_name: "Carla Mendoza", birth_date: "2001-02-19", sex: "Female", contact_number: "09195550103", address: "Brgy. Mabini" },
      { id: 4, full_name: "Daniel Santos", birth_date: "1979-08-27", sex: "Male", contact_number: "09205550104", address: "Brgy. Rizal" },
      { id: 5, full_name: "Sofia Navarro", birth_date: "1997-12-10", sex: "Female", contact_number: "09215550105", address: "Brgy. Luna" }
    ],
    appointments: [
      { id: 101, patient_id: 1, appointment_date: "2026-12-09", time_slot: "09:00", service_type: "General Checkup", status: "Scheduled" },
      { id: 102, patient_id: 2, appointment_date: "2026-12-09", time_slot: "10:00", service_type: "Immunization / Vaccination", status: "Waiting" },
      { id: 103, patient_id: 3, appointment_date: "2026-12-09", time_slot: "10:30", service_type: "Prenatal Care", status: "Waiting" },
      { id: 104, patient_id: 4, appointment_date: "2026-12-09", time_slot: "11:00", service_type: "Dental Consultation", status: "In Consultation" },
      { id: 105, patient_id: 5, appointment_date: "2026-12-09", time_slot: "08:30", service_type: "General Checkup", status: "Completed" }
    ],
    medicines: [
      { id: 201, name: "Paracetamol 500mg", unit: "tablet", stock_qty: 120 },
      { id: 202, name: "Amoxicillin 500mg", unit: "capsule", stock_qty: 80 },
      { id: 203, name: "Oral Rehydration Salts", unit: "sachet", stock_qty: 60 }
    ],
    dispensedCount: 0
  };
}
