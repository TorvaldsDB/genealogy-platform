import { Field, ID, ObjectType } from "@nestjs/graphql";
import { Gender } from "./person.enums";

@ObjectType()
export class Person {
  @Field(() => ID)
  id: string;

  @Field()
  firstName: string;

  @Field(() => String, { nullable: true })
  lastName?: string | null;

  @Field(() => Gender)
  gender: Gender;

  @Field(() => Date, { nullable: true })
  birthDate?: Date | null;

  @Field(() => String, { nullable: true })
  avatarUrl?: string | null;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;
}
