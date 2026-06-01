import { Field, ObjectType } from "@nestjs/graphql";
import { Person } from "./person.model";
import { Relationship } from "./relationship.model";

@ObjectType()
export class PersonProfile extends Person {
  @Field(() => [Relationship])
  relationships: Relationship[];

  @Field(() => [Person])
  connectedPeople: Person[];
}

