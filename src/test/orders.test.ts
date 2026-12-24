import { describe, expect, it } from "vitest";

import { matchedPlace } from "@/lib/matching";
import { EMPTY_ORDER, validateOrder } from "@/lib/orders";

const valid = {
  ...EMPTY_ORDER,
  pickup: "Hyderabad",
  delivery: "Bengaluru",
  cargo: "Packaged food cartons",
  weight: "8",
  date: "2027-01-10",
  language: "Telugu",
};

describe("order form", () => {
  it("accepts a complete order", () => {
    expect(validateOrder(valid, "2027-01-01")).toEqual({});
  });

  it("asks for every required field", () => {
    expect(Object.keys(validateOrder(EMPTY_ORDER, "2027-01-01")).sort()).toEqual(
      ["cargo", "date", "delivery", "language", "pickup", "weight"],
    );
  });

  it("rejects a date in the past and a weight of zero", () => {
    const errors = validateOrder({ ...valid, date: "2026-12-31", weight: "0" }, "2027-01-01");
    expect(errors.date).toBeDefined();
    expect(errors.weight).toBeDefined();
  });
});

describe("explaining a match", () => {
  it("names the saved place that matched the pickup", () => {
    const driver = {
      city: "Warangal",
      service_areas: ["Hyderabad, Telangana"],
      languages: ["Telugu"],
      vehicle_type: "Pickup",
      capacity_tonnes: 2,
    };
    expect(matchedPlace(driver, "Hyderabad")).toBe("Hyderabad, Telangana");
    expect(matchedPlace(driver, "Mumbai")).toBeNull();
  });
});
