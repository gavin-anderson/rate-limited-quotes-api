import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
  const data = [
    { text: "Programs must be written for people to read.", author: "Harold Abelson" },
    { text: "Talk is cheap. Show me the code.", author: "Linus Torvalds" },
    { text: "Simplicity is the soul of efficiency.", author: "Austin Freeman" },
  ];
  for (const q of data) await prisma.quote.create({ data: q });
}
main().finally(() => prisma.$disconnect());
