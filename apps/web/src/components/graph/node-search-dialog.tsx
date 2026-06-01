"use client";

import type { GraphNodeData } from "@kinweave/types";
import { Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, Input } from "@kinweave/ui";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";

interface NodeSearchDialogProps {
  open: boolean;
  nodes: GraphNodeData[];
  onOpenChange: (open: boolean) => void;
  onSelect: (nodeId: string) => void;
}

export function NodeSearchDialog({ open, nodes, onOpenChange, onSelect }: NodeSearchDialogProps) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const normalized = query.toLowerCase().trim();
    if (!normalized) {
      return nodes.slice(0, 8);
    }

    return nodes.filter((node) => node.label.toLowerCase().includes(normalized)).slice(0, 8);
  }, [nodes, query]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Search graph</DialogTitle>
          <DialogDescription>Jump to a person and center the graph around them.</DialogDescription>
        </DialogHeader>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search people..." className="pl-9" autoFocus />
        </div>
        <div className="max-h-72 space-y-2 overflow-auto">
          {filtered.map((node) => (
            <Button
              key={node.id}
              variant="ghost"
              className="w-full justify-start"
              onClick={() => {
                onSelect(node.id);
                onOpenChange(false);
              }}
            >
              <span className="h-2 w-2 rounded-full bg-primary" />
              {node.label}
            </Button>
          ))}
          {filtered.length === 0 ? <p className="rounded-md border p-4 text-sm text-muted-foreground">No matching person.</p> : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

