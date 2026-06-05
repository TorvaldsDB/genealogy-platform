"use client";

import type { CytoscapeGraph } from "@kinweave/types";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@kinweave/ui";
import { ArrowUpRight, Network } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { buildFamilyTreeModel } from "./family-tree-data";
import { FamilyTreeView } from "./family-tree-view";

interface FamilyTreeExplorerProps {
  graph: CytoscapeGraph;
  focusId: string;
}

export function FamilyTreeExplorer({ graph, focusId }: FamilyTreeExplorerProps) {
  const router = useRouter();
  const model = useMemo(() => buildFamilyTreeModel(graph, focusId), [focusId, graph]);
  const focusNode = model.nodes.find((node) => node.id === focusId);
  const maleCount = model.nodes.filter((node) => node.genderTone === "male").length;
  const femaleCount = model.nodes.filter((node) => node.genderTone === "female").length;

  return (
    <div className="grid h-[calc(100vh-4rem)] grid-cols-1 overflow-hidden lg:grid-cols-[1fr_340px]">
      <section className="graph-grid graph-vignette relative min-h-[560px] overflow-hidden bg-[#171412]">
        <div className="absolute left-4 top-4 z-10 max-w-sm rounded-lg border bg-background/90 p-4 shadow-lg backdrop-blur">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Network className="h-4 w-4" />
            Family tree
          </div>
          <h1 className="mt-2 text-xl font-semibold">{focusNode?.person.label ?? model.lineLabel}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Shows the paternal ancestor chain and descendants for each ancestor. Spouses are not included in this tree view.
          </p>
        </div>

        <FamilyTreeView graph={graph} focusId={focusId} onOpenPerson={(nodeId) => router.push(`/person/${nodeId}`)} />

        <div className="absolute bottom-4 left-4 rounded-lg border bg-background/86 px-3 py-2 text-xs text-muted-foreground backdrop-blur">
          Scroll to zoom, drag the canvas, double-click a card to open its profile.
        </div>
      </section>

      <aside className="overflow-y-auto border-l bg-card p-5">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Network className="h-4 w-4" />
          Tree summary
        </div>

        <Card className="mt-5 bg-background/70">
          <CardHeader>
            <CardTitle>{focusNode?.person.label ?? "Family tree"}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Badge variant="calm">{model.nodes.length} people</Badge>
            <Badge variant="secondary">{maleCount} male</Badge>
            <Badge variant="warm">{femaleCount} female</Badge>
            <Badge variant="secondary">{model.edges.length} parent links</Badge>
          </CardContent>
        </Card>

        <div className="mt-5 space-y-2">
          <p className="text-sm font-medium">Ancestor line and descendants</p>
          {model.nodes.map((node) => (
            <div key={node.id} className="rounded-md border bg-background/60 p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{node.person.label}</p>
                  <p className="mt-1 text-xs capitalize text-muted-foreground">{node.genderTone}</p>
                </div>
                <Button variant="outline" size="icon" asChild>
                  <Link href={`/person/${node.id}`} aria-label={`Open ${node.person.label}`}>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
