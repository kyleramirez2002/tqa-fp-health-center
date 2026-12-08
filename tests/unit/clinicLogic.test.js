import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  nextQueueStatus,
  validateDispenseInput,
  computeWaitMinutes,
  buildSeedData
} from "../../app/clinicLogic.js";

describe("Clinic Appointment & Dispensing Logic", () => {
  it("advances queue status from Scheduled to Waiting", () => {
    assert.equal(nextQueueStatus("Scheduled"), "Waiting");
  });

  it("returns null when advancing a Completed status", () => {
    assert.equal(nextQueueStatus("Completed"), null);
  });

  it("rejects zero, negative, or non-integer dispense quantities", () => {
    const med = { id: 201, name: "Paracetamol 500mg", stock_qty: 50 };
    assert.equal(validateDispenseInput(med, 0).valid, false);
    assert.equal(validateDispenseInput(med, -3).valid, false);
    assert.equal(validateDispenseInput(med, 1.5).valid, false);
  });

  it("rejects dispense quantity exceeding available stock", () => {
    const med = { id: 201, name: "Paracetamol 500mg", stock_qty: 10 };
    const result = validateDispenseInput(med, 15);
    assert.equal(result.valid, false);
    assert.match(result.error, /Insufficient stock/);
  });

  it("accepts valid dispense quantity within stock", () => {
    const med = { id: 201, name: "Paracetamol 500mg", stock_qty: 25 };
    const result = validateDispenseInput(med, 5);
    assert.equal(result.valid, true);
    assert.equal(result.error, null);
  });

  it("computes estimated wait time and provides at least 10 seed records", () => {
    assert.equal(computeWaitMinutes(3, 12), 36);
    assert.equal(computeWaitMinutes(-2, 10), 0);

    const seed = buildSeedData();
    const totalRecords = seed.patients.length + seed.appointments.length + seed.medicines.length;
    assert.ok(totalRecords >= 10);
  });
});
