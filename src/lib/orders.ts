import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import type { Company, Driver, Order } from "@/lib/account";
import { LANGUAGES, VEHICLE_TYPES, type OrderStatus } from "@/lib/constants";

export type Interest = Tables<"order_interests">;

export const ANY_VEHICLE = "any";

export type OrderValues = {
  pickup: string;
  delivery: string;
  cargo: string;
  weight: string;
  date: string;
  language: string;
  vehicleType: string;
};

export const EMPTY_ORDER: OrderValues = {
  pickup: "",
  delivery: "",
  cargo: "",
  weight: "",
  date: "",
  language: "",
  vehicleType: ANY_VEHICLE,
};

export type OrderErrors = Partial<Record<keyof OrderValues, string>>;

/** Today's date in the visitor's own time zone, as YYYY-MM-DD. */
export function localToday(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

const orderSchema = z.object({
  pickup: z.string().trim().min(2, "Enter the pickup city or area.").max(160, "That location is too long."),
  delivery: z.string().trim().min(2, "Enter the delivery city or area.").max(160, "That location is too long."),
  cargo: z.string().trim().min(3, "Describe what needs to be moved.").max(500, "Keep the description under 500 characters."),
  weight: z.coerce
    .number("Enter the weight in tonnes.")
    .positive("Weight must be more than 0.")
    .max(200, "Weight looks too high. Enter it in tonnes."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a preferred date."),
  language: z.enum(LANGUAGES, "Choose a language for communication."),
  vehicleType: z.union([z.literal(ANY_VEHICLE), z.enum(VEHICLE_TYPES)], "Choose a vehicle type."),
});

export function validateOrder(values: OrderValues, today: string): OrderErrors {
  const errors: OrderErrors = {};
  const result = orderSchema.safeParse(values);
  if (!result.success) {
    for (const issue of result.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !(key in errors)) errors[key as keyof OrderValues] = issue.message;
    }
  }
  if (!errors.date && values.date < today) errors.date = "The preferred date cannot be in the past.";
  return errors;
}

function unwrap<T>(result: { data: T | null; error: unknown }): T {
  if (result.error) throw result.error;
  if (result.data === null) throw new Error("No data returned");
  return result.data;
}

export async function createOrder(companyId: string, values: OrderValues): Promise<Order> {
  return unwrap(
    await supabase
      .from("orders")
      .insert({
        company_id: companyId,
        pickup_location: values.pickup.trim(),
        delivery_location: values.delivery.trim(),
        cargo_description: values.cargo.trim(),
        weight_tonnes: Number(values.weight),
        preferred_date: values.date,
        preferred_language: values.language,
        vehicle_type: values.vehicleType === ANY_VEHICLE ? null : values.vehicleType,
      })
      .select()
      .single(),
  );
}

export async function updateOrder(
  orderId: string,
  patch: { status: OrderStatus; accepted_driver_id?: string | null },
): Promise<Order> {
  return unwrap(
    await supabase
      .from("orders")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", orderId)
      .select()
      .single(),
  );
}

export async function addInterest(orderId: string, driverId: string) {
  const { error } = await supabase
    .from("order_interests")
    .upsert({ order_id: orderId, driver_id: driverId }, { onConflict: "order_id,driver_id", ignoreDuplicates: true });
  if (error) throw error;
}

export async function removeInterest(orderId: string, driverId: string) {
  const { error } = await supabase
    .from("order_interests")
    .delete()
    .eq("order_id", orderId)
    .eq("driver_id", driverId);
  if (error) throw error;
}

/** A company's own orders, newest first. */
export const companyOrdersQuery = (companyId: string) =>
  queryOptions({
    queryKey: ["orders", "company", companyId],
    queryFn: async (): Promise<Order[]> =>
      unwrap(
        await supabase
          .from("orders")
          .select("*")
          .eq("company_id", companyId)
          .order("created_at", { ascending: false })
          .order("id")
          .limit(200),
      ),
  });

async function countOrders(companyId: string, statuses: OrderStatus[]): Promise<number> {
  const { count, error } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("company_id", companyId)
    .in("status", statuses);
  if (error) throw error;
  return count ?? 0;
}

export const companyStatsQuery = (companyId: string) =>
  queryOptions({
    queryKey: ["orders", "company", companyId, "stats"],
    queryFn: async () => {
      const [waiting, active, delivered] = await Promise.all([
        countOrders(companyId, ["requested"]),
        countOrders(companyId, ["accepted", "in_transit"]),
        countOrders(companyId, ["delivered"]),
      ]);
      return { waiting, active, delivered };
    },
  });

/** Registered drivers whose vehicle can carry the order; location is compared afterwards as text. */
export const candidateDriversQuery = (weightTonnes: number, vehicleType: string | null) =>
  queryOptions({
    queryKey: ["drivers", "candidates", weightTonnes, vehicleType],
    queryFn: async (): Promise<Driver[]> => {
      let query = supabase.from("drivers").select("*").gte("capacity_tonnes", weightTonnes);
      if (vehicleType) query = query.eq("vehicle_type", vehicleType);
      return unwrap(await query.order("id").limit(1000));
    },
  });

export const interestsForOrdersQuery = (orderIds: string[]) =>
  queryOptions({
    queryKey: ["interests", "orders", orderIds],
    queryFn: async (): Promise<Interest[]> => {
      if (orderIds.length === 0) return [];
      return unwrap(
        await supabase.from("order_interests").select("*").in("order_id", orderIds).order("created_at").limit(1000),
      );
    },
  });

export const driversByIdsQuery = (driverIds: string[]) =>
  queryOptions({
    queryKey: ["drivers", "byId", driverIds],
    queryFn: async (): Promise<Driver[]> => {
      if (driverIds.length === 0) return [];
      return unwrap(await supabase.from("drivers").select("*").in("id", driverIds));
    },
  });

/** Orders a driver is allowed to see: open ones, and ones a company gave to this driver. */
export const driverOrdersQuery = (driverId: string) =>
  queryOptions({
    queryKey: ["orders", "driver", driverId],
    queryFn: async (): Promise<Order[]> =>
      unwrap(
        await supabase
          .from("orders")
          .select("*")
          .order("preferred_date")
          .order("id")
          .limit(1000),
      ),
  });

export const companiesByIdsQuery = (companyIds: string[]) =>
  queryOptions({
    queryKey: ["companies", "byId", companyIds],
    queryFn: async (): Promise<Company[]> => {
      if (companyIds.length === 0) return [];
      return unwrap(await supabase.from("companies").select("*").in("id", companyIds));
    },
  });

export const driverInterestsQuery = (driverId: string) =>
  queryOptions({
    queryKey: ["interests", "driver", driverId],
    queryFn: async (): Promise<Interest[]> =>
      unwrap(
        await supabase.from("order_interests").select("*").eq("driver_id", driverId).order("created_at").limit(1000),
      ),
  });

export function uniqueSorted(ids: (string | null)[]): string[] {
  return [...new Set(ids.filter((id): id is string => !!id))].sort();
}

export function formatDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
