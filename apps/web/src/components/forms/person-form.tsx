"use client";

import type { Person } from "@kinweave/types";
import { genderTypes } from "@kinweave/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Input, Label } from "@kinweave/ui";
import { useForm } from "react-hook-form";
import { z } from "zod";

const schema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().optional(),
  gender: z.enum(genderTypes).optional(),
  birthDate: z.string().optional(),
  avatarUrl: z.string().url("Use a valid URL").optional().or(z.literal(""))
});

export type PersonFormValues = z.infer<typeof schema>;

interface PersonFormProps {
  person?: Person | null;
  submitLabel?: string;
  loading?: boolean;
  onSubmit: (values: PersonFormValues) => void | Promise<void>;
}

export function PersonForm({ person, submitLabel = "Save person", loading, onSubmit }: PersonFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<PersonFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: person?.firstName ?? "",
      lastName: person?.lastName ?? "",
      gender: person?.gender ?? "unknown",
      birthDate: person?.birthDate ? person.birthDate.slice(0, 10) : "",
      avatarUrl: person?.avatarUrl ?? ""
    }
  });

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="firstName">First name</Label>
          <Input id="firstName" {...register("firstName")} placeholder="Elena" />
          {errors.firstName ? <p className="text-xs text-destructive">{errors.firstName.message}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">Last name</Label>
          <Input id="lastName" {...register("lastName")} placeholder="Rivera" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="gender">Gender</Label>
          <select
            id="gender"
            className="h-10 w-full rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            {...register("gender")}
          >
            {genderTypes.map((gender) => (
              <option key={gender} value={gender}>
                {gender}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="birthDate">Birth date</Label>
          <Input id="birthDate" type="date" {...register("birthDate")} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="avatarUrl">Avatar URL</Label>
        <Input id="avatarUrl" {...register("avatarUrl")} placeholder="https://..." />
        {errors.avatarUrl ? <p className="text-xs text-destructive">{errors.avatarUrl.message}</p> : null}
      </div>
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Saving..." : submitLabel}
      </Button>
    </form>
  );
}

