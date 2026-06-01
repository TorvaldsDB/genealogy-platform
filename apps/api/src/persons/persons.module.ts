import { Module } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { PersonsResolver } from "./persons.resolver";
import { PersonsService } from "./persons.service";

@Module({
  providers: [PersonsResolver, PersonsService, PrismaService],
  exports: [PersonsService]
})
export class PersonsModule {}

