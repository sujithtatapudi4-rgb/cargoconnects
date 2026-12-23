import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import type { Role } from "@/lib/constants";
import { splitAreas, type RegistrationValues } from "@/lib/registration";

export type Company = Tables<"companies">;
export type Driver = Tables<"drivers">;
export type Order = Tables<"orders">;

export type Account =
  | { role: "company"; company: Company }
  | { role: "driver"; driver: Driver }
  | null;

export const accountQuery = (userId: string) =>
  queryOptions({
    queryKey: ["account", userId],
    queryFn: async (): Promise<Account> => {
      const [company, driver] = await Promise.all([
        supabase.from("companies").select("*").eq("user_id", userId).maybeSingle(),
        supabase.from("drivers").select("*").eq("user_id", userId).maybeSingle(),
      ]);
      if (company.error) throw company.error;
      if (driver.error) throw driver.error;
      if (company.data) return { role: "company", company: company.data };
      if (driver.data) return { role: "driver", driver: driver.data };
      return null;
    },
  });

function companyFields(values: RegistrationValues) {
  return {
    name: values.name.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    city: values.city.trim(),
    languages: values.languages,
  };
}

function driverFields(values: RegistrationValues) {
  return {
    ...companyFields(values),
    vehicle_type: values.vehicleType,
    vehicle_number: values.vehicleNumber.trim().toUpperCase(),
    capacity_tonnes: Number(values.capacity),
    service_areas: splitAreas(values.serviceAreas),
  };
}

/** Creates or updates the signed-in user's own profile for their role. */
export async function saveProfile(role: Role, userId: string, values: RegistrationValues) {
  const result =
    role === "company"
      ? await supabase
          .from("companies")
          .upsert({ user_id: userId, ...companyFields(values) }, { onConflict: "user_id" })
      : await supabase
          .from("drivers")
          .upsert({ user_id: userId, ...driverFields(values) }, { onConflict: "user_id" });
  if (result.error) throw result.error;
}

export function companyToValues(company: Company): RegistrationValues {
  return {
    name: company.name,
    email: company.email,
    phone: company.phone,
    city: company.city,
    languages: company.languages,
    vehicleType: "",
    vehicleNumber: "",
    capacity: "",
    serviceAreas: "",
  };
}

export function driverToValues(driver: Driver): RegistrationValues {
  return {
    name: driver.name,
    email: driver.email,
    phone: driver.phone,
    city: driver.city,
    languages: driver.languages,
    vehicleType: driver.vehicle_type,
    vehicleNumber: driver.vehicle_number,
    capacity: String(driver.capacity_tonnes),
    serviceAreas: driver.service_areas.join("; "),
  };
}

export function friendlyError(error: unknown): string {
  console.error(error);
  return "Something went wrong while saving. Please check your connection and try again.";
}
