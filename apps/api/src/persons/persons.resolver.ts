import { Args, ID, Mutation, Query, Resolver } from "@nestjs/graphql";
import { UseGuards } from "@nestjs/common";
import { CurrentUser } from "../auth/current-user.decorator";
import { GqlAuthGuard } from "../auth/gql-auth.guard";
import { JwtUser } from "../auth/auth.models";
import { GraphPayload } from "./graph.model";
import { CreatePersonInput, CreateRelationshipInput, UpdatePersonInput } from "./person.inputs";
import { Person } from "./person.model";
import { PersonProfile } from "./person-profile.model";
import { PersonsService } from "./persons.service";
import { Relationship } from "./relationship.model";

@Resolver(() => Person)
@UseGuards(GqlAuthGuard)
export class PersonsResolver {
  constructor(private readonly personsService: PersonsService) {}

  @Query(() => [Person])
  persons() {
    return this.personsService.findAll();
  }

  @Query(() => PersonProfile)
  person(@Args("id", { type: () => ID }) id: string) {
    return this.personsService.findOne(id);
  }

  @Query(() => GraphPayload)
  graph(@Args("personId", { type: () => ID }) personId: string) {
    return this.personsService.graph(personId);
  }

  @Mutation(() => Person)
  createPerson(@Args("input") input: CreatePersonInput, @CurrentUser() user: JwtUser) {
    return this.personsService.createPerson(input, user.id);
  }

  @Mutation(() => Person)
  updatePerson(@Args("input") input: UpdatePersonInput) {
    return this.personsService.updatePerson(input);
  }

  @Mutation(() => Relationship)
  createRelationship(@Args("input") input: CreateRelationshipInput) {
    return this.personsService.createRelationship(input);
  }
}

