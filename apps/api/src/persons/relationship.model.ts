import { Field, ID, ObjectType } from "@nestjs/graphql";
import { Person } from "./person.model";
import { RelationType } from "./person.enums";

@ObjectType()
export class Relationship {
  @Field(() => ID)
  id: string;

  @Field()
  sourceId: string;

  @Field()
  targetId: string;

  @Field(() => RelationType)
  relationType: RelationType;

  @Field(() => Person)
  source: Person;

  @Field(() => Person)
  target: Person;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;
}
