import { Field, ID, InputType } from "@nestjs/graphql";
import { IsIn, IsOptional, IsString, IsUrl, MinLength } from "class-validator";
import { Gender, RelationType } from "./person.enums";

@InputType()
export class CreatePersonInput {
  @Field()
  @IsString()
  @MinLength(1)
  firstName: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  lastName?: string;

  @Field(() => Gender, { nullable: true })
  @IsOptional()
  gender?: Gender;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  birthDate?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsUrl({ require_tld: false })
  avatarUrl?: string;
}

@InputType()
export class UpdatePersonInput {
  @Field(() => ID)
  id: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  @MinLength(1)
  firstName?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  lastName?: string;

  @Field(() => Gender, { nullable: true })
  @IsOptional()
  gender?: Gender;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  birthDate?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsUrl({ require_tld: false })
  avatarUrl?: string;
}

@InputType()
export class CreateRelationshipInput {
  @Field(() => ID)
  @IsString()
  sourceId: string;

  @Field(() => ID)
  @IsString()
  targetId: string;

  @Field(() => RelationType)
  @IsIn(Object.values(RelationType))
  relationType: RelationType;
}
