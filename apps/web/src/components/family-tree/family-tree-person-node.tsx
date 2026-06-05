"use client";

import { Badge, cn } from "@kinweave/ui";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { PersonAvatar } from "@/components/app/person-avatar";
import { formatBirthDate } from "@/lib/format";
import type { FamilyTreeGenderTone, FamilyTreeNode } from "./family-tree-data";

export type FamilyTreePersonNodeData = Omit<FamilyTreeNode, "position">;

const cardToneClasses: Record<FamilyTreeGenderTone, string> = {
  male: "border-sky-300/50 bg-sky-50/95 shadow-sky-950/10 dark:border-sky-400/40 dark:bg-sky-950/50",
  female: "border-rose-300/50 bg-rose-50/95 shadow-rose-950/10 dark:border-rose-400/40 dark:bg-rose-950/50",
  neutral: "border-emerald-300/40 bg-card/95 shadow-emerald-950/10"
};

const genderLabels: Record<FamilyTreeGenderTone, string> = {
  male: "Male",
  female: "Female",
  neutral: "Unknown"
};

export function FamilyTreePersonNode({ data }: NodeProps) {
  const node = data as FamilyTreePersonNodeData;

  return (
    <div className={cn("w-[232px] rounded-2xl border p-4 text-card-foreground shadow-xl backdrop-blur", cardToneClasses[node.genderTone])}>
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <div className="flex items-start gap-3">
        <PersonAvatar person={node.person} className="h-12 w-12" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate font-semibold">{node.person.label}</p>
            {node.person.focus ? <Badge variant="warm">Focus</Badge> : null}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{formatBirthDate(node.person.birthDate)}</p>
        </div>
      </div>
      <div className="mt-3 rounded-lg border border-current/10 bg-white/45 px-3 py-2 text-xs font-medium text-muted-foreground dark:bg-black/20">
        {genderLabels[node.genderTone]}
      </div>
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
    </div>
  );
}
