"use client";

import type { CytoscapeGraph, GraphNodeData } from "@kinweave/types";
import { relationLabels } from "@kinweave/types";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@kinweave/ui";
import { ArrowUpRight, Network } from "lucide-react";
import { useMemo, useRef } from "react";
import { useGraphStore } from "@/stores/graph-store";
import { GraphToolbar } from "./graph-toolbar";
import { KinGraph, type KinGraphHandle } from "./kin-graph";
import { NodeSearchDialog } from "./node-search-dialog";

interface GraphExplorerProps {
  graph: CytoscapeGraph;
  focusId: string;
}

export function GraphExplorer({ graph, focusId }: GraphExplorerProps) {
  const router = useRouter();
  const graphRef = useRef<KinGraphHandle | null>(null);
  const layout = useGraphStore((state) => state.layout);
  const showLabels = useGraphStore((state) => state.showLabels);
  const selectedNodeId = useGraphStore((state) => state.selectedNodeId) ?? focusId;
  const searchOpen = useGraphStore((state) => state.searchOpen);
  const setLayout = useGraphStore((state) => state.setLayout);
  const toggleLabels = useGraphStore((state) => state.toggleLabels);
  const setSelectedNodeId = useGraphStore((state) => state.setSelectedNodeId);
  const setSearchOpen = useGraphStore((state) => state.setSearchOpen);

  const nodes = useMemo(() => graph.nodes.map((node) => node.data), [graph.nodes]);
  const selectedNode = nodes.find((node) => node.id === selectedNodeId) ?? nodes.find((node) => node.id === focusId);
  const connectedEdges = graph.edges.filter((edge) => edge.data.source === selectedNode?.id || edge.data.target === selectedNode?.id);

  return (
    <div className="grid h-[calc(100vh-4rem)] grid-cols-1 overflow-hidden lg:grid-cols-[1fr_340px]">
      <section className="graph-grid graph-vignette relative min-h-[560px] overflow-hidden bg-[#171412]">
        <GraphToolbar
          layout={layout}
          showLabels={showLabels}
          onZoomIn={() => graphRef.current?.zoomIn()}
          onZoomOut={() => graphRef.current?.zoomOut()}
          onFit={() => graphRef.current?.fit()}
          onCenter={() => graphRef.current?.center()}
          onToggleLabels={toggleLabels}
          onSearch={() => setSearchOpen(true)}
          onLayoutChange={(nextLayout) => {
            setLayout(nextLayout);
            graphRef.current?.runLayout(nextLayout);
          }}
        />
        <KinGraph
          ref={graphRef}
          graph={graph}
          layout={layout}
          showLabels={showLabels}
          selectedNodeId={selectedNode?.id ?? null}
          onSelectNode={setSelectedNodeId}
          onOpenPerson={(nodeId) => router.push(`/person/${nodeId}`)}
        />
        <div className="absolute bottom-4 left-4 rounded-lg border bg-background/86 px-3 py-2 text-xs text-muted-foreground backdrop-blur">
          Drag nodes, scroll to zoom, double-click a node to open its profile.
        </div>
        <NodeSearchDialog
          open={searchOpen}
          nodes={nodes}
          onOpenChange={setSearchOpen}
          onSelect={(nodeId) => graphRef.current?.focusNode(nodeId)}
        />
      </section>

      <aside className="border-l bg-card p-5">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Network className="h-4 w-4" />
          Node inspector
        </div>
        {selectedNode ? (
          <div className="mt-5 space-y-4">
            <Card className="bg-background/70">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle>{selectedNode.label}</CardTitle>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {selectedNode.id === focusId ? "Focused person" : "Connected graph member"}
                    </p>
                  </div>
                  <Button variant="outline" size="icon" asChild>
                    <Link href={`/person/${selectedNode.id}`} aria-label={`Open ${selectedNode.label}`}>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {selectedNode.gender ? <Badge variant="secondary">{selectedNode.gender}</Badge> : null}
                  {selectedNode.focus ? <Badge variant="warm">Focus</Badge> : null}
                  <Badge variant="calm">{connectedEdges.length} relationships</Badge>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-2">
              <p className="text-sm font-medium">Relationships</p>
              {connectedEdges.length > 0 ? (
                connectedEdges.map((edge) => {
                  const otherId = edge.data.source === selectedNode.id ? edge.data.target : edge.data.source;
                  const other = nodes.find((node) => node.id === otherId) as GraphNodeData | undefined;
                  return (
                    <button
                      key={edge.data.id}
                      className="w-full rounded-md border bg-background/60 p-3 text-left transition hover:border-primary/40 hover:bg-accent"
                      onClick={() => graphRef.current?.focusNode(otherId)}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-medium">{other?.label ?? "Unknown"}</span>
                        <Badge variant="outline">{relationLabels[edge.data.type]}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {edge.data.source === selectedNode.id ? "Outgoing" : "Incoming"} relationship
                      </p>
                    </button>
                  );
                })
              ) : (
                <p className="rounded-md border p-3 text-sm text-muted-foreground">No relationships yet. Create one from the person profile.</p>
              )}
            </div>
          </div>
        ) : (
          <p className="mt-5 rounded-md border p-4 text-sm text-muted-foreground">Select a node to inspect relationships.</p>
        )}
      </aside>
    </div>
  );
}

