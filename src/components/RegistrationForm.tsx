import { useState, type FormEvent } from "react";

import { FieldError } from "@/components/cc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LANGUAGES, VEHICLE_TYPES, type Role } from "@/lib/constants";
import {
  validateRegistration,
  type FieldErrors,
  type RegistrationValues,
} from "@/lib/registration";
import { cn } from "@/lib/utils";

type Props = {
  role: Role;
  initial: RegistrationValues;
  submitLabel: string;
  pendingLabel: string;
  pending: boolean;
  error: string | null;
  onSubmit: (values: RegistrationValues) => void;
};

export function LanguagePicker({
  value,
  onChange,
  describedBy,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  describedBy?: string | undefined;
}) {
  return (
    <div role="group" aria-label="Preferred languages" aria-describedby={describedBy} className="flex flex-wrap gap-2">
      {LANGUAGES.map((language) => {
        const selected = value.includes(language);
        return (
          <button
            key={language}
            type="button"
            aria-pressed={selected}
            onClick={() =>
              onChange(selected ? value.filter((l) => l !== language) : [...value, language])
            }
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
              selected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input text-foreground hover:bg-accent",
            )}
          >
            {language}
          </button>
        );
      })}
    </div>
  );
}

export function RegistrationForm({
  role,
  initial,
  submitLabel,
  pendingLabel,
  pending,
  error,
  onSubmit,
}: Props) {
  const [values, setValues] = useState<RegistrationValues>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const isDriver = role === "driver";

  const set = <K extends keyof RegistrationValues>(key: K, value: RegistrationValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const found = validateRegistration(role, values);
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit(values);
  };

  const text = (
    key: "name" | "email" | "phone" | "city" | "vehicleNumber" | "capacity" | "serviceAreas",
    label: string,
    props: React.ComponentProps<typeof Input> = {},
    hint?: string,
  ) => (
    <div className="space-y-1.5">
      <Label htmlFor={`reg-${key}`}>{label}</Label>
      <Input
        id={`reg-${key}`}
        value={values[key]}
        onChange={(e) => set(key, e.target.value)}
        aria-invalid={errors[key] ? true : undefined}
        aria-describedby={errors[key] ? `reg-${key}-error` : undefined}
        {...props}
      />
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      <FieldError id={`reg-${key}-error`} message={errors[key]} />
    </div>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        {text("name", isDriver ? "Driver or owner name" : "Company name", { autoComplete: isDriver ? "name" : "organization" })}
        {text("email", isDriver ? "Email" : "Company email", { type: "email", autoComplete: "email", inputMode: "email" })}
        {text("phone", "Contact phone number", { type: "tel", autoComplete: "tel", inputMode: "tel", placeholder: "+91 98765 43210" })}
        {text("city", "Present location / operating city", { placeholder: "Hyderabad, Telangana" })}
      </div>

      <div className="space-y-2">
        <Label>Preferred language(s)</Label>
        <LanguagePicker
          value={values.languages}
          onChange={(next) => set("languages", next)}
          describedBy={errors.languages ? "reg-languages-error" : undefined}
        />
        <FieldError id="reg-languages-error" message={errors.languages} />
      </div>

      {isDriver ? (
        <>
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="reg-vehicleType">Vehicle type</Label>
              <Select value={values.vehicleType} onValueChange={(v) => set("vehicleType", v)}>
                <SelectTrigger
                  id="reg-vehicleType"
                  aria-invalid={errors.vehicleType ? true : undefined}
                  aria-describedby={errors.vehicleType ? "reg-vehicleType-error" : undefined}
                >
                  <SelectValue placeholder="Choose a type" />
                </SelectTrigger>
                <SelectContent>
                  {VEHICLE_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError id="reg-vehicleType-error" message={errors.vehicleType} />
            </div>
            {text("vehicleNumber", "Vehicle number", { placeholder: "TS09AB1234", autoCapitalize: "characters" })}
            {text("capacity", "Capacity (tonnes)", { inputMode: "decimal", placeholder: "10" })}
          </div>
          {text(
            "serviceAreas",
            "Other service areas (optional)",
            { placeholder: "Warangal; Vijayawada" },
            "Other cities you can pick up from. Separate them with a semicolon (;).",
          )}
        </>
      ) : null}

      {error ? (
        <p role="alert" className="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
        {pending ? pendingLabel : submitLabel}
      </Button>
    </form>
  );
}
