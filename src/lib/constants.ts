export const ROLES = ["company", "driver"] as const;
export type Role = (typeof ROLES)[number];

export function isRole(value: unknown): value is Role {
  return value === "company" || value === "driver";
}

export const ROLE_LABEL: Record<Role, string> = {
  company: "Company",
  driver: "Driver / Vehicle Owner",
};

export const LANGUAGES = [
  "English",
  "Hindi",
  "Telugu",
  "Tamil",
  "Kannada",
  "Malayalam",
  "Marathi",
  "Gujarati",
  "Bengali",
  "Punjabi",
  "Odia",
  "Urdu",
] as const;

export const VEHICLE_TYPES = [
  "Mini truck",
  "Pickup",
  "Open truck",
  "Container truck",
  "Trailer",
  "Tanker",
  "Refrigerated truck",
] as const;

export const ORDER_STATUSES = [
  "requested",
  "accepted",
  "in_transit",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  requested: "Requested",
  accepted: "Accepted",
  in_transit: "In transit",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function statusLabel(status: string): string {
  return (STATUS_LABEL as Record<string, string>)[status] ?? status;
}

export type SampleLoad = {
  id: string;
  pickup: string;
  destination: string;
  goods: string;
  weightTonnes: number;
  vehicleType: (typeof VEHICLE_TYPES)[number];
  budget: string;
};

// Examples for the home page only. These are not real orders.
export const SAMPLE_LOADS: SampleLoad[] = [
  { id: "s1", pickup: "Hyderabad", destination: "Bengaluru", goods: "Packaged food cartons", weightTonnes: 8, vehicleType: "Container truck", budget: "₹42,000" },
  { id: "s2", pickup: "Mumbai", destination: "Pune", goods: "Furniture and fittings", weightTonnes: 3, vehicleType: "Open truck", budget: "₹14,500" },
  { id: "s3", pickup: "Chennai", destination: "Coimbatore", goods: "Textile rolls", weightTonnes: 5, vehicleType: "Container truck", budget: "₹26,000" },
  { id: "s4", pickup: "Vijayawada", destination: "Visakhapatnam", goods: "Fresh produce", weightTonnes: 4, vehicleType: "Refrigerated truck", budget: "₹31,000" },
  { id: "s5", pickup: "Delhi", destination: "Jaipur", goods: "Steel pipes", weightTonnes: 18, vehicleType: "Trailer", budget: "₹58,000" },
  { id: "s6", pickup: "Ahmedabad", destination: "Surat", goods: "Courier parcels", weightTonnes: 1, vehicleType: "Mini truck", budget: "₹7,500" },
];
