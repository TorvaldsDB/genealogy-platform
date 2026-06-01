import type { Person, RelationType } from "@kinweave/types";
import { relationLabels } from "@kinweave/types";

export function personName(person?: Pick<Person, "firstName" | "lastName"> | null) {
  if (!person) {
    return "Unknown person";
  }

  return [person.firstName, person.lastName].filter(Boolean).join(" ");
}

export function initials(person?: Pick<Person, "firstName" | "lastName"> | null) {
  const name = personName(person);
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function formatBirthDate(value?: string | null) {
  if (!value) {
    return "Birth date unknown";
  }

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  }).format(new Date(value));
}

export function relationLabel(type: RelationType) {
  return relationLabels[type] ?? type;
}

