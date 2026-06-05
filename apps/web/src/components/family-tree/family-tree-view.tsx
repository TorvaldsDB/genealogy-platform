"use client";

import type { CytoscapeGraph } from "@kinweave/types";
import { Background, Controls, MarkerType, ReactFlow, type Edge, type Node, type NodeTypes } from "@xyflow/react";
import { useMemo } from "react";
import { buildFamilyTreeModel } from "./family-tree-data";
import { FamilyTreePersonNode, type FamilyTreePersonNodeData } from "./family-tree-person-node";

interface FamilyTreeViewProps {
  graph: CytoscapeGraph;
  focusId: string;
  onOpenPerson: (nodeId: string) => void;
}

const nodeTypes = {
  familyPerson: FamilyTreePersonNode
} satisfies NodeTypes;

export function FamilyTreeView({ graph, focusId, onOpenPerson }: FamilyTreeViewProps) {
  const model = useMemo(() => buildFamilyTreeModel(graph, focusId), [focusId, graph]);

  const nodes = useMemo<Array<Node<FamilyTreePersonNodeData>>>(
    () =>
      model.nodes.map((node) => ({
        id: node.id,
        type: "familyPerson",
        position: node.position,
        data: {
          id: node.id,
          person: node.person,
          genderTone: node.genderTone
        },
        draggable: false,
        selectable: true
      })),
    [model.nodes]
  );

  const edges = useMemo<Edge[]>(
    () =>
      model.edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: "smoothstep",
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: "#10b981"
        },
        style: {
          stroke: "#10b981",
          strokeWidth: 2.4
        }
      })),
    [model.edges]
  );

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      fitView
      fitViewOptions={{ padding: 0.24 }}
      minZoom={0.28}
      maxZoom={1.6}
      nodesDraggable={false}
      proOptions={{ hideAttribution: true }}
      onNodeDoubleClick={(_, node) => onOpenPerson(node.id)}
    >
      <Background color="rgba(16, 185, 129, 0.28)" gap={28} />
      <Controls position="bottom-left" />
    </ReactFlow>
  );
}
