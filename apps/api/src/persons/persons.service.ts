import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Gender, RelationType, relationshipLabels } from "./person.enums";
import { PrismaService } from "../prisma/prisma.service";
import { CreatePersonInput, CreateRelationshipInput, UpdatePersonInput } from "./person.inputs";

@Injectable()
export class PersonsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.person.findMany({
      orderBy: [{ updatedAt: "desc" }, { firstName: "asc" }]
    });
  }

  async findOne(id: string) {
    const person = await this.prisma.person.findUnique({
      where: { id },
      include: {
        sourceRelationships: {
          include: {
            source: true,
            target: true
          }
        },
        targetRelationships: {
          include: {
            source: true,
            target: true
          }
        }
      }
    });

    if (!person) {
      throw new NotFoundException("Person not found.");
    }

    const relationships = [...person.sourceRelationships, ...person.targetRelationships];
    const connectedPeople = new Map<string, (typeof relationships)[number]["source"]>();

    for (const relationship of relationships) {
      if (relationship.sourceId !== person.id) {
        connectedPeople.set(relationship.source.id, relationship.source);
      }
      if (relationship.targetId !== person.id) {
        connectedPeople.set(relationship.target.id, relationship.target);
      }
    }

    const { sourceRelationships, targetRelationships, ...profile } = person;
    return {
      ...profile,
      relationships,
      connectedPeople: Array.from(connectedPeople.values())
    };
  }

  async createPerson(input: CreatePersonInput, createdById: string) {
    return this.prisma.person.create({
      data: {
        firstName: input.firstName.trim(),
        lastName: input.lastName?.trim() || null,
        gender: input.gender ?? Gender.unknown,
        birthDate: input.birthDate ? new Date(input.birthDate) : null,
        avatarUrl: input.avatarUrl?.trim() || null,
        createdById
      }
    });
  }

  async updatePerson(input: UpdatePersonInput) {
    await this.assertPersonExists(input.id);

    const data = {
      firstName: input.firstName?.trim(),
      lastName: input.lastName === undefined ? undefined : input.lastName?.trim() || null,
      gender: input.gender,
      birthDate: input.birthDate === undefined ? undefined : input.birthDate ? new Date(input.birthDate) : null,
      avatarUrl: input.avatarUrl === undefined ? undefined : input.avatarUrl?.trim() || null
    };

    return this.prisma.person.update({
      where: { id: input.id },
      data
    });
  }

  async createRelationship(input: CreateRelationshipInput) {
    if (input.sourceId === input.targetId) {
      throw new BadRequestException("A person cannot be related to themselves.");
    }

    await Promise.all([this.assertPersonExists(input.sourceId), this.assertPersonExists(input.targetId)]);

    return this.prisma.relationship.create({
      data: {
        sourceId: input.sourceId,
        targetId: input.targetId,
        relationType: input.relationType
      },
      include: {
        source: true,
        target: true
      }
    });
  }

  async graph(personId: string) {
    await this.assertPersonExists(personId);

    const [persons, relationships] = await Promise.all([
      this.prisma.person.findMany({
        orderBy: [{ firstName: "asc" }, { lastName: "asc" }]
      }),
      this.prisma.relationship.findMany()
    ]);

    return {
      nodes: persons.map((person) => ({
        data: {
          id: person.id,
          firstName: person.firstName,
          lastName: person.lastName,
          label: [person.firstName, person.lastName].filter(Boolean).join(" "),
          avatarUrl: person.avatarUrl,
          gender: person.gender,
          birthDate: person.birthDate,
          focus: person.id === personId
        }
      })),
      edges: relationships.map((relationship) => ({
        data: {
          id: relationship.id,
          source: relationship.sourceId,
          target: relationship.targetId,
          type: relationship.relationType as RelationType,
          label: relationshipLabels[relationship.relationType as RelationType]
        }
      }))
    };
  }

  private async assertPersonExists(id: string) {
    const person = await this.prisma.person.findUnique({
      where: { id },
      select: { id: true }
    });

    if (!person) {
      throw new NotFoundException("Person not found.");
    }
  }
}

