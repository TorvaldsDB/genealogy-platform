import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("kinweave123", 10);

  const user = await prisma.user.upsert({
    where: { email: "demo@kinweave.local" },
    update: {},
    create: {
      email: "demo@kinweave.local",
      password
    }
  });

  const people = [
    {
      id: "p-elena",
      firstName: "Elena",
      lastName: "Rivera",
      gender: "female" as const,
      birthDate: new Date("1958-04-13"),
      avatarUrl: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=256&q=80"
    },
    {
      id: "p-marcus",
      firstName: "Marcus",
      lastName: "Rivera",
      gender: "male" as const,
      birthDate: new Date("1955-09-27"),
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80"
    },
    {
      id: "p-sofia",
      firstName: "Sofia",
      lastName: "Rivera",
      gender: "female" as const,
      birthDate: new Date("1985-01-09"),
      avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&q=80"
    },
    {
      id: "p-daniel",
      firstName: "Daniel",
      lastName: "Rivera",
      gender: "male" as const,
      birthDate: new Date("1988-07-21"),
      avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=256&q=80"
    },
    {
      id: "p-amelia",
      firstName: "Amelia",
      lastName: "Chen",
      gender: "female" as const,
      birthDate: new Date("1987-11-04"),
      avatarUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=256&q=80"
    },
    {
      id: "p-mia",
      firstName: "Mia",
      lastName: "Rivera",
      gender: "female" as const,
      birthDate: new Date("2017-06-15"),
      avatarUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=256&q=80"
    }
  ];

  for (const person of people) {
    await prisma.person.upsert({
      where: { id: person.id },
      update: person,
      create: {
        ...person,
        createdById: user.id
      }
    });
  }

  const relationships = [
    { id: "r-elena-marcus-spouse", sourceId: "p-elena", targetId: "p-marcus", relationType: "spouse" as const },
    { id: "r-elena-sofia-parent", sourceId: "p-elena", targetId: "p-sofia", relationType: "parent" as const },
    { id: "r-marcus-sofia-parent", sourceId: "p-marcus", targetId: "p-sofia", relationType: "parent" as const },
    { id: "r-elena-daniel-parent", sourceId: "p-elena", targetId: "p-daniel", relationType: "parent" as const },
    { id: "r-marcus-daniel-parent", sourceId: "p-marcus", targetId: "p-daniel", relationType: "parent" as const },
    { id: "r-sofia-daniel-sibling", sourceId: "p-sofia", targetId: "p-daniel", relationType: "sibling" as const },
    { id: "r-sofia-amelia-spouse", sourceId: "p-sofia", targetId: "p-amelia", relationType: "spouse" as const },
    { id: "r-sofia-mia-parent", sourceId: "p-sofia", targetId: "p-mia", relationType: "parent" as const },
    { id: "r-amelia-mia-parent", sourceId: "p-amelia", targetId: "p-mia", relationType: "parent" as const }
  ];

  for (const relationship of relationships) {
    await prisma.relationship.upsert({
      where: { id: relationship.id },
      update: relationship,
      create: relationship
    });
  }

  console.log("Seeded KinWeave demo graph: demo@kinweave.local / kinweave123");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

