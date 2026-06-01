import { Field, ObjectType } from "@nestjs/graphql";
import { User } from "../users/user.model";

@ObjectType()
export class AuthPayload {
  @Field()
  token: string;

  @Field(() => User)
  user: User;
}

export interface JwtUser {
  id: string;
  email: string;
}

