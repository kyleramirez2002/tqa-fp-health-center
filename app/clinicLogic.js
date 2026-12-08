export const VALID_APPOINTMENT_STATUSES = [
  "Scheduled",
  "Waiting",
  "In Consultation",
  "Completed",
  "Cancelled",
];

export function validatePatientRegistration(patient) {
  if (!patient || typeof patient !== "object") {
    return { valid: false, error: "Patient record is required." };
  }

  const fullName = typeof patient.name === "string" ? patient.name.trim() : "";
  if (!fullName) {
    return { valid: false, error: "Patient full name is required." };
  }

  const age = Number(patient.age);
  if (!Number.isInteger(age) || age < 0 || age > 130) {
    return { valid: false, error: "Enter a valid patient age between 0 and 130." };
  }

  const contact = typeof patient.contact === "string" ? patient.contact.trim() : "";
  if (!contact) {
    return { valid: false, error: "Patient contact number is required." };
  }

  return {
    valid: true,
    error: null,
    normalized: {
      ...patient,
      name: fullName,
      age,
      contact,
    },
  };
}

export function validateAppointmentStatus(currentStatus, nextStatus) {
  if (typeof nextStatus !== "string" || !VALID_APPOINTMENT_STATUSES.includes(nextStatus.trim())) {
    return {
      valid: false,
      error: `Invalid status. Allowed values: ${VALID_APPOINTMENT_STATUSES.join(", ")}.`,
    };
  }

  const cleanNext = nextStatus.trim();
  if (currentStatus && nextQueueStatus(currentStatus) !== cleanNext && cleanNext !== "Cancelled") {
    return {
      valid: false,
      error: `Cannot transition appointment from ${currentStatus} to ${cleanNext}.`,
    };
  }

  return { valid: true, error: null, status: cleanNext };
}
