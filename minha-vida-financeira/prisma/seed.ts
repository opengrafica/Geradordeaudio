import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { LESSONS } from "./lessons";

const prisma = new PrismaClient();

const PLANS = [
  {
    slug: "mensal", name: "Mensal", interval: "MONTHLY" as const, months: 1, priceCents: 2990, highlight: false,
    description: "Ideal para conhecer a plataforma e começar a organizar suas finanças.",
    features: ["Acesso completo à plataforma", "Escola com 10 módulos", "Todas as calculadoras e simuladores", "Relatórios em PDF", "Suporte por chamados"],
  },
  {
    slug: "semestral", name: "Semestral", interval: "SEMIANNUAL" as const, months: 6, priceCents: 14990, highlight: false,
    description: "Seis meses para sair das dívidas e montar sua reserva.",
    features: ["Tudo do plano Mensal", "Economia de 16% em relação ao mensal", "Tempo para completar a Escola"],
  },
  {
    slug: "anual", name: "Anual", interval: "ANNUAL" as const, months: 12, priceCents: 23990, highlight: true,
    description: "O melhor custo-benefício para transformar sua vida financeira.",
    features: ["Tudo do plano Semestral", "Economia de 33% em relação ao mensal", "Um ano inteiro de acompanhamento de metas"],
  },
];

async function main() {
  for (const p of PLANS) {
    await prisma.plan.upsert({ where: { slug: p.slug }, create: p, update: {} });
  }
  for (const l of LESSONS) {
    await prisma.lesson.upsert({ where: { slug: l.slug }, create: l, update: {} });
  }
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    const exists = await prisma.user.findUnique({ where: { email } });
    if (!exists) {
      await prisma.user.create({
        data: { email, name: process.env.ADMIN_NAME ?? "Administrador", role: "ADMIN", passwordHash: await bcrypt.hash(password, 12), lgpdConsentAt: new Date() },
      });
      console.log(`Administrador criado: ${email}`);
    }
  }
  console.log("Seed concluído.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
