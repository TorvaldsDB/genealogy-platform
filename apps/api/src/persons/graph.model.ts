import { Field, ObjectType } from "@nestjs/graphql";
import { Gender, RelationType } from "./person.enums";

@ObjectType()
export class GraphNodeData {
  @Field()
  id: string;

  @Field()
  firstName: string;

  @Field(() => String, { nullable: true })
  lastName?: string | null;

  @Field()
  label: string;

  @Field(() => String, { nullable: true })
  avatarUrl?: string | null;

  @Field(() => Gender, { nullable: true })
  gender?: Gender | null;

  @Field(() => Date, { nullable: true })
  birthDate?: Date | null;

  @Field()
  focus: boolean;
}

@ObjectType()
export class GraphNode {
  @Field(() => GraphNodeData)
  data: GraphNodeData;
}

@ObjectType()
export class GraphEdgeData {
  @Field()
  id: string;

  @Field()
  source: string;

  @Field()
  target: string;

  @Field(() => RelationType)
  type: RelationType;

  @Field()
  label: string;
}

@ObjectType()
export class GraphEdge {
  @Field(() => GraphEdgeData)
  data: GraphEdgeData;
}

@ObjectType()
export class GraphPayload {
  @Field(() => [GraphNode])
  nodes: GraphNode[];

  @Field(() => [GraphEdge])
  edges: GraphEdge[];
}
