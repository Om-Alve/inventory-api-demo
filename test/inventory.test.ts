import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Inventory, OutOfStock } from "../src/inventory.ts";

describe("inventory", () => {
  it("reports what is on the shelf and what is reserved", () => {
    const inventory = new Inventory();
    assert.deepEqual(inventory.level("MUG-01"), { sku: "MUG-01", available: 120, reserved: 0 });
    assert.equal(inventory.level("NOPE-00"), undefined);
  });

  it("takes a reserved unit off the shelf", () => {
    const inventory = new Inventory();
    const reservation = inventory.reserveStock("MUG-01");
    assert.deepEqual(reservation.holds, ["MUG-01#120"]);
    assert.deepEqual(inventory.level("MUG-01"), { sku: "MUG-01", available: 119, reserved: 1 });
  });

  it("refuses a reservation the shelf cannot fill", () => {
    const inventory = new Inventory();
    assert.throws(() => inventory.reserveStock("TIN-07"), OutOfStock);
    assert.deepEqual(inventory.level("TIN-07"), { sku: "TIN-07", available: 0, reserved: 0 });
  });

  it("puts a released reservation back on the shelf", () => {
    const inventory = new Inventory();
    const reservation = inventory.reserveStock("TEA-12");
    assert.deepEqual(inventory.release(reservation.id), reservation);
    assert.deepEqual(inventory.level("TEA-12"), { sku: "TEA-12", available: 40, reserved: 0 });
    assert.equal(inventory.release(reservation.id), undefined);
  });
});
