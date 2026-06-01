"use client";

import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@kinweave/ui";
import { Crosshair, Focus, LocateFixed, Minus, Plus, Route, Search, Tags } from "lucide-react";
import type { GraphLayout } from "@/stores/graph-store";

interface GraphToolbarProps {
  layout: GraphLayout;
  showLabels: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
  onCenter: () => void;
  onToggleLabels: () => void;
  onSearch: () => void;
  onLayoutChange: (layout: GraphLayout) => void;
}

const layouts: Array<{ value: GraphLayout; label: string }> = [
  { value: "cose", label: "Organic cose" },
  { value: "circle", label: "Circle" },
  { value: "breadthfirst", label: "Generations" }
];

export function GraphToolbar({
  layout,
  showLabels,
  onZoomIn,
  onZoomOut,
  onFit,
  onCenter,
  onToggleLabels,
  onSearch,
  onLayoutChange
}: GraphToolbarProps) {
  return (
    <div className="absolute left-4 top-4 z-10 flex flex-wrap items-center gap-2 rounded-lg border bg-background/86 p-2 shadow-lg backdrop-blur">
      <Button size="icon" variant="ghost" aria-label="Zoom in" onClick={onZoomIn}>
        <Plus className="h-4 w-4" />
      </Button>
      <Button size="icon" variant="ghost" aria-label="Zoom out" onClick={onZoomOut}>
        <Minus className="h-4 w-4" />
      </Button>
      <Button size="icon" variant="ghost" aria-label="Fit graph" onClick={onFit}>
        <Focus className="h-4 w-4" />
      </Button>
      <Button size="icon" variant="ghost" aria-label="Center graph" onClick={onCenter}>
        <LocateFixed className="h-4 w-4" />
      </Button>
      <Button size="icon" variant={showLabels ? "secondary" : "ghost"} aria-label="Toggle relationship labels" onClick={onToggleLabels}>
        <Tags className="h-4 w-4" />
      </Button>
      <Button size="icon" variant="ghost" aria-label="Search node" onClick={onSearch}>
        <Search className="h-4 w-4" />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            <Route className="h-4 w-4" />
            {layouts.find((item) => item.value === layout)?.label ?? "Layout"}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {layouts.map((item) => (
            <DropdownMenuItem key={item.value} onClick={() => onLayoutChange(item.value)}>
              <Crosshair className="mr-2 h-4 w-4" />
              {item.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

