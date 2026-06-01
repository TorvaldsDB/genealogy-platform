"use client";

import type { Person, RelationType } from "@kinweave/types";
import { relationTypes } from "@kinweave/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Label } from "@kinweave/ui";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { personName, relationLabel } from "@/lib/format";

const schema = z.object({
  targetId: z.string().min(1, "Choose a person"),
  relationType: z.enum(relationTypes)
});

export type RelationshipFormValues = z.infer<typeof schema>;

interface RelationshipFormProps {
  people: Person[];
  currentPersonId: string;
  loading?: boolean;
  onSubmit: (values: RelationshipFormValues) => void | Promise<void>;
}

export function RelationshipForm({ people, currentPersonId, loading, onSubmit }: RelationshipFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RelationshipFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      targetId: "",
      relationType: "parent" satisfies RelationType
    }
  });

  const options = people.filter((person) => person.id !== currentPersonId);

  return (
    <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <div className="space-y-2">
        <Label htmlFor="targetId">Connected person</Label>
        <select
          id="targetId"
          className="h-10 w-full rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          {...register("targetId")}
        >
          <option value="">Choose a person</option>
          {options.map((person) => (
            <option key={person.id} value={person.id}>
              {personName(person)}
            </option>
          ))}
        </select>
        {errors.targetId ? <p className="text-xs text-destructive">{errors.targetId.message}</p> : null}
      </div>
      <div className="space-y-2">
        <Label htmlFor="relationType">Relationship from this person</Label>
        <select
          id="relationType"
          className="h-10 w-full rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          {...register("relationType")}
        >
          {relationTypes.map((type) => (
            <option key={type} value={type}>
              {relationLabel(type)}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit" disabled={loading || options.length === 0} className="w-full">
        {loading ? "Connecting..." : "Create relationship"}
      </Button>
    </form>
  );
}

