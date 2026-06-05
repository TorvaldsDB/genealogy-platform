import dagre from "@dagrejs/dagre";
import type { CytoscapeGraph, GraphEdgeData, GraphNodeData } from "@kinweave/types";

const NODE_WIDTH = 232;
const NODE_HEIGHT = 116;

export type FamilyTreeGenderTone = "male" | "female" | "neutral";

export interface FamilyTreeNode {
  id: string;
  person: GraphNodeData;
  genderTone: FamilyTreeGenderTone;
  position: {
    x: number;
    y: number;
  };
}

export interface FamilyTreeEdge {
  id: string;
  source: string;
  target: string;
}

export interface FamilyTreeModel {
  lineLabel: string;
  nodes: FamilyTreeNode[];
  edges: FamilyTreeEdge[];
}

function parentEdgeForTree(edge: GraphEdgeData): FamilyTreeEdge | null {
  if (edge.type === "parent") {
    return {
      id: edge.id,
      source: edge.source,
      target: edge.target
    };
  }

  if (edge.type === "child") {
    return {
      id: edge.id,
      source: edge.target,
      target: edge.source
    };
  }

  return null;
}

function genderToneForPerson(person: GraphNodeData): FamilyTreeGenderTone {
  if (person.gender === "male") {
    return "male";
  }

  if (person.gender === "female") {
    return "female";
  }

  return "neutral";
}

function addDescendants(parentId: string, childrenByParent: Map<string, string[]>, includedIds: Set<string>) {
  for (const childId of childrenByParent.get(parentId) ?? []) {
    if (includedIds.has(childId)) {
      continue;
    }

    includedIds.add(childId);
    addDescendants(childId, childrenByParent, includedIds);
  }
}

function applyDagreLayout(nodes: FamilyTreeNode[], edges: FamilyTreeEdge[]) {
  const graph = new dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));
  graph.setGraph({
    rankdir: "TB",
    align: "UL",
    nodesep: 56,
    ranksep: 92,
    marginx: 48,
    marginy: 48
  });

  for (const node of nodes) {
    graph.setNode(node.id, {
      width: NODE_WIDTH,
      height: NODE_HEIGHT
    });
  }

  for (const edge of edges) {
    graph.setEdge(edge.source, edge.target);
  }

  dagre.layout(graph);

  return nodes.map((node) => {
    const layoutNode = graph.node(node.id) as { x?: number; y?: number } | undefined;
    return {
      ...node,
      position: {
        x: (layoutNode?.x ?? 0) - NODE_WIDTH / 2,
        y: (layoutNode?.y ?? 0) - NODE_HEIGHT / 2
      }
    };
  });
}

export function buildFamilyTreeModel(graph: CytoscapeGraph, focusId: string): FamilyTreeModel {
  const peopleById = new Map(graph.nodes.map((node) => [node.data.id, node.data]));
  const focusPerson = peopleById.get(focusId);
  const parentEdges = graph.edges.map((edge) => parentEdgeForTree(edge.data)).filter((edge): edge is FamilyTreeEdge => Boolean(edge));
  const childrenByParent = new Map<string, string[]>();
  const maleParentByChild = new Map<string, string>();

  for (const edge of parentEdges) {
    const children = childrenByParent.get(edge.source) ?? [];
    children.push(edge.target);
    childrenByParent.set(edge.source, children);

    if (!maleParentByChild.has(edge.target) && peopleById.get(edge.source)?.gender === "male") {
      maleParentByChild.set(edge.target, edge.source);
    }
  }

  const ancestorIds = new Set<string>();
  let currentId: string | undefined = focusPerson?.id;
  while (currentId && !ancestorIds.has(currentId)) {
    ancestorIds.add(currentId);
    currentId = maleParentByChild.get(currentId);
  }

  const includedIds = new Set(ancestorIds);
  for (const ancestorId of ancestorIds) {
    addDescendants(ancestorId, childrenByParent, includedIds);
  }

  const nodesById = new Map<string, FamilyTreeNode>();
  for (const node of graph.nodes) {
    if (!includedIds.has(node.data.id)) {
      continue;
    }

    nodesById.set(node.data.id, {
      id: node.data.id,
      person: node.data,
      genderTone: genderToneForPerson(node.data),
      position: {
        x: 0,
        y: 0
      }
    });
  }

  const edges: FamilyTreeEdge[] = [];
  for (const treeEdge of parentEdges) {
    if (!includedIds.has(treeEdge.source) || !includedIds.has(treeEdge.target)) {
      continue;
    }

    edges.push(treeEdge);
  }

  const nodes = applyDagreLayout(Array.from(nodesById.values()), edges);

  return {
    lineLabel: focusPerson ? `${focusPerson.label} ancestor line` : "Ancestor line",
    nodes,
    edges
  };
}
