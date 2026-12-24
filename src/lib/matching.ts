// Matching compares the text of saved locations. It is not GPS distance.

export function normalizePlace(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N},\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function placeParts(value: string): string[] {
  return normalizePlace(value)
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

function containsWords(haystack: string, needle: string): boolean {
  return ` ${haystack} `.includes(` ${needle} `);
}

/** True when two typed places share a city or area name, e.g. "Hyderabad" and "Hyderabad, Telangana". */
export function placesMatch(a: string, b: string): boolean {
  const partsA = placeParts(a);
  const partsB = placeParts(b);
  return partsA.some((pa) => partsB.some((pb) => containsWords(pa, pb) || containsWords(pb, pa)));
}

export type MatchDriver = {
  city: string;
  service_areas: string[];
  languages: string[];
  vehicle_type: string;
  capacity_tonnes: number;
};

export type MatchOrder = {
  pickup_location: string;
  weight_tonnes: number;
  vehicle_type: string | null;
  preferred_language: string;
};

export function driverCoversPickup(driver: MatchDriver, pickup: string): boolean {
  return [driver.city, ...driver.service_areas].some((place) => placesMatch(place, pickup));
}

export function vehicleSuits(driver: MatchDriver, order: MatchOrder): boolean {
  if (Number(driver.capacity_tonnes) < Number(order.weight_tonnes)) return false;
  return !order.vehicle_type || order.vehicle_type === driver.vehicle_type;
}

export function speaksLanguage(driver: MatchDriver, order: MatchOrder): boolean {
  return driver.languages.includes(order.preferred_language);
}

export type Matched<T> = { item: T; languageMatch: boolean };

function languageFirst<T>(list: Matched<T>[]): Matched<T>[] {
  return [...list].sort((x, y) => Number(y.languageMatch) - Number(x.languageMatch));
}

/** Drivers near the pickup with a suitable vehicle; those speaking the order's language come first. */
export function matchDriversForOrder<D extends MatchDriver>(
  order: MatchOrder,
  drivers: D[],
): Matched<D>[] {
  return languageFirst(
    drivers
      .filter((d) => driverCoversPickup(d, order.pickup_location) && vehicleSuits(d, order))
      .map((d) => ({ item: d, languageMatch: speaksLanguage(d, order) })),
  );
}

/** Orders a driver can take: pickup in their city or service areas and a load their vehicle can carry. */
export function matchOrdersForDriver<O extends MatchOrder>(
  driver: MatchDriver,
  orders: O[],
): Matched<O>[] {
  return languageFirst(
    orders
      .filter((o) => driverCoversPickup(driver, o.pickup_location) && vehicleSuits(driver, o))
      .map((o) => ({ item: o, languageMatch: speaksLanguage(driver, o) })),
  );
}

/** The driver's saved place that matches the pickup, so the match can be explained. */
export function matchedPlace(driver: MatchDriver, pickup: string): string | null {
  return [driver.city, ...driver.service_areas].find((place) => placesMatch(place, pickup)) ?? null;
}
