import { z } from "zod";

import { LANGUAGES, VEHICLE_TYPES, isRole, type Role } from "@/lib/constants";

export type RegistrationValues = {
  name: string;
  email: string;
  phone: string;
  city: string;
  languages: string[];
  vehicleType: string;
  vehicleNumber: string;
  capacity: string;
  serviceAreas: string;
};

export const EMPTY_REGISTRATION: RegistrationValues = {
  name: "",
  email: "",
  phone: "",
  city: "",
  languages: [],
  vehicleType: "",
  vehicleNumber: "",
  capacity: "",
  serviceAreas: "",
};

export const emailSchema = z.string().trim().email("Enter a valid email address, like name@example.com.");

const baseSchema = z.object({
  name: z.string().trim().min(2, "Please enter a name.").max(120, "That name is too long."),
  email: emailSchema,
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9][0-9\s-]{6,17}$/, "Enter a phone number with 7 to 15 digits."),
  city: z.string().trim().min(2, "Please enter your city.").max(120, "That location is too long."),
  languages: z
    .array(z.enum(LANGUAGES))
    .min(1, "Choose at least one language."),
});

const driverSchema = baseSchema.extend({
  vehicleType: z.enum(VEHICLE_TYPES, "Choose your vehicle type."),
  vehicleNumber: z
    .string()
    .trim()
    .min(4, "Enter the vehicle number, like TS09AB1234.")
    .max(20, "That vehicle number is too long."),
  capacity: z.coerce
    .number("Enter the capacity in tonnes.")
    .positive("Capacity must be more than 0.")
    .max(200, "Capacity looks too high. Enter it in tonnes."),
  serviceAreas: z.string().max(400, "Too many service areas."),
});

export type FieldErrors = Partial<Record<keyof RegistrationValues, string>>;

export function validateRegistration(role: Role, values: RegistrationValues): FieldErrors {
  const result = (role === "driver" ? driverSchema : baseSchema).safeParse(values);
  if (result.success) return {};
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !(key in errors)) {
      errors[key as keyof RegistrationValues] = issue.message;
    }
  }
  return errors;
}

export function splitAreas(value: string): string[] {
  return value
    .split(/[;\n]/)
    .map((area) => area.trim())
    .filter((area) => area.length > 0);
}

// Details typed before sign-up wait here only as a pre-fill for the confirmation step.
const PENDING_KEY = "cc.pending-registration";

export function savePendingRegistration(role: Role, values: RegistrationValues) {
  window.localStorage.setItem(PENDING_KEY, JSON.stringify({ role, values }));
}

export function readPendingRegistration(): { role: Role; values: RegistrationValues } | null {
  try {
    const raw = window.localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { role?: unknown; values?: Partial<RegistrationValues> };
    if (!isRole(parsed.role) || !parsed.values) return null;
    return { role: parsed.role, values: { ...EMPTY_REGISTRATION, ...parsed.values } };
  } catch {
    return null;
  }
}

export function clearPendingRegistration() {
  window.localStorage.removeItem(PENDING_KEY);
}
