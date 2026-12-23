import { describe, expect, it } from "vitest";

import { matchDriversForOrder, matchOrdersForDriver, placesMatch } from "@/lib/matching";

const driver = (over: Partial<Parameters<typeof matchOrdersForDriver>[0]> & { name: string }) => ({
  city: "Hyderabad",
  service_areas: [] as string[],
  languages: ["Telugu"],
  vehicle_type: "Container truck",
  capacity_tonnes: 10,
  ...over,
});

const order = {
  pickup_location: "Hyderabad, Telangana",
  weight_tonnes: 8,
  vehicle_type: "Container truck",
  preferred_language: "Hindi",
};

describe("location matching", () => {
  it("matches Hyderabad with Hyderabad, Telangana regardless of case and punctuation", () => {
    expect(placesMatch("Hyderabad", "Hyderabad, Telangana")).toBe(true);
    expect(placesMatch("hyderabad.", "HYDERABAD , Telangana")).toBe(true);
  });

  it("does not match different cities", () => {
    expect(placesMatch("Hyderabad", "Mumbai, Maharashtra")).toBe(false);
  });
});

describe("drivers shown for an order", () => {
  it("shows only drivers whose location matches the pickup", () => {
    const result = matchDriversForOrder(order, [driver({ name: "A" }), driver({ name: "B", city: "Pune" })]);
    expect(result.map((m) => m.item.name)).toEqual(["A"]);
  });

  it("hides drivers whose capacity or vehicle type is unsuitable", () => {
    const result = matchDriversForOrder(order, [
      driver({ name: "small", capacity_tonnes: 5 }),
      driver({ name: "wrong type", vehicle_type: "Tanker" }),
      driver({ name: "ok" }),
    ]);
    expect(result.map((m) => m.item.name)).toEqual(["ok"]);
  });

  it("puts drivers who speak the order's language first", () => {
    const result = matchDriversForOrder(order, [
      driver({ name: "telugu" }),
      driver({ name: "hindi", languages: ["Hindi", "English"] }),
    ]);
    expect(result.map((m) => m.item.name)).toEqual(["hindi", "telugu"]);
    expect(result.map((m) => m.languageMatch)).toEqual([true, false]);
  });
});

describe("orders shown to a driver", () => {
  it("includes orders picked up in a selected service area", () => {
    const d = driver({ name: "D", city: "Warangal", service_areas: ["Hyderabad"] });
    expect(matchOrdersForDriver(d, [order])).toHaveLength(1);
    expect(matchOrdersForDriver(driver({ name: "E", city: "Warangal" }), [order])).toHaveLength(0);
  });
});
