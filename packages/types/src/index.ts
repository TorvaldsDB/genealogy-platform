export const relationTypes = ["parent", "child", "spouse", "sibling"] as const;
export type RelationType = (typeof relationTypes)[number];

export const genderTypes = ["male", "female", "other", "unknown"] as const;
export type Gender = (typeof genderTypes)[number];

export interface AuthUser {
  id: string;
  email: string;
}

export interface Person {
  id: string;
  firstName: string;
  lastName?: string | null;
  gender?: Gender | null;
  birthDate?: string | null;
  avatarUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Relationship {
  id: string;
  sourceId: string;
  targetId: string;
  relationType: RelationType;
  source?: Person;
  target?: Person;
}

export interface PersonProfile extends Person {
  relationships: Relationship[];
  connectedPeople: Person[];
}

export interface GraphNodeData {
  id: string;
  firstName: string;
  lastName?: string | null;
  label: string;
  avatarUrl?: string | null;
  gender?: Gender | null;
  birthDate?: string | null;
  focus?: boolean;
}

export interface GraphEdgeData {
  id: string;
  source: string;
  target: string;
  type: RelationType;
  label: string;
}

export interface CytoscapeGraph {
  nodes: Array<{ data: GraphNodeData }>;
  edges: Array<{ data: GraphEdgeData }>;
}

export const relationLabels: Record<RelationType, string> = {
  parent: "Parent",
  child: "Child",
  spouse: "Spouse",
  sibling: "Sibling"
};

