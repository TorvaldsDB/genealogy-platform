import { registerEnumType } from "@nestjs/graphql";

export enum Gender {
  male = "male",
  female = "female",
  other = "other",
  unknown = "unknown"
}

export enum RelationType {
  parent = "parent",
  child = "child",
  spouse = "spouse",
  sibling = "sibling"
}

registerEnumType(Gender, {
  name: "Gender"
});

registerEnumType(RelationType, {
  name: "RelationType"
});

export const relationshipLabels: Record<RelationType, string> = {
  [RelationType.parent]: "Parent",
  [RelationType.child]: "Child",
  [RelationType.spouse]: "Spouse",
  [RelationType.sibling]: "Sibling"
};

