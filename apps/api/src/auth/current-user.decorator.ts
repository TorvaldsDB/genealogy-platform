import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { GqlExecutionContext } from "@nestjs/graphql";
import { JwtUser } from "./auth.models";

export const CurrentUser = createParamDecorator((_: unknown, context: ExecutionContext): JwtUser => {
  const ctx = GqlExecutionContext.create(context);
  return ctx.getContext().req.user;
});

