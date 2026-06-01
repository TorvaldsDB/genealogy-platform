"use client";

/* eslint-disable @next/next/no-img-element */

import type { Person } from "@kinweave/types";
import { cn } from "@kinweave/ui";
import { useEffect, useState } from "react";
import { initials } from "@/lib/format";

interface PersonAvatarProps {
  person: Pick<Person, "firstName" | "lastName" | "avatarUrl" | "gender">;
  className?: string;
}

export function PersonAvatar({ person, className }: PersonAvatarProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(person.avatarUrl && !failed);

  useEffect(() => {
    setFailed(false);
  }, [person.avatarUrl]);

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-primary/20 bg-accent text-sm font-semibold text-primary shadow-sm",
        className
      )}
    >
      {showImage ? (
        <img
          src={person.avatarUrl ?? ""}
          alt=""
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <span>{initials(person)}</span>
      )}
    </div>
  );
}
