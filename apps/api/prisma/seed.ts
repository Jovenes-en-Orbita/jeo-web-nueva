import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcrypt";
import * as fs from "fs";
import * as path from "path";

const prisma = new PrismaClient();

interface SeedCategory {
  slug: string;
  name: string;
  description?: string;
}

interface SeedReference {
  title: string;
  author?: string;
  publisher?: string;
  url?: string;
}

interface SeedArticle {
  title: string;
  slug: string;
  summary: string;
  content: string;
  author: string;
  date: string;
  readTimeMinutes: number;
  status: string;
  categorySlugs: string[];
  tags: string[];
  references: SeedReference[];
}

interface NewsSeedPayload {
  categories: SeedCategory[];
  articles: SeedArticle[];
}

async function seedAdminUser() {
  console.log("🌌 Seeding admin user...");

  const passwordHash = await bcrypt.hash("JeoArgentina*2026", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@jovenesenorbita.com" },
    update: {
      passwordHash,
      name: "Director JEO",
      role: "SUPERADMIN",
      department: "DIRECCION",
      active: true,
    },
    create: {
      email: "admin@jovenesenorbita.com",
      passwordHash,
      name: "Director JEO",
      role: "SUPERADMIN",
      department: "DIRECCION",
      active: true,
    },
  });

  console.log(`👤 Main admin user seeded: ${adminUser.email}`);
}

async function seedNews() {
  const dataPath = path.join(__dirname, "data", "news-seed.json");
  if (!fs.existsSync(dataPath)) {
    console.warn(
      `⚠️ News seed file not found at ${dataPath}, skipping news seed.`,
    );
    return;
  }

  const raw = fs.readFileSync(dataPath, "utf-8");
  const payload: NewsSeedPayload = JSON.parse(raw);

  console.log(`🏷️  Seeding ${payload.categories.length} news categories...`);
  const categoryIdBySlug = new Map<string, string>();

  for (const cat of payload.categories) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description ?? null,
      },
      create: {
        slug: cat.slug,
        name: cat.name,
        description: cat.description ?? null,
      },
    });
    categoryIdBySlug.set(saved.slug, saved.id);
  }

  console.log(`📰 Seeding ${payload.articles.length} news articles...`);
  let seededCount = 0;

  for (const article of payload.articles) {
    const categoryConnections = article.categorySlugs
      .map((slug) => categoryIdBySlug.get(slug))
      .filter((id): id is string => Boolean(id))
      .map((id) => ({ id }));

    const referenceCreates = (article.references || []).map((ref) => ({
      title: ref.title,
      author: ref.author ?? null,
      publisher: ref.publisher ?? null,
      url: ref.url ?? null,
    }));

    const publishedDate = new Date(article.date);

    await prisma.newsArticle.upsert({
      where: { slug: article.slug },
      update: {
        title: article.title,
        summary: article.summary,
        content: article.content,
        author: article.author,
        date: publishedDate,
        readTimeMinutes: article.readTimeMinutes,
        status: article.status || "PUBLISHED",
        tags: article.tags || [],
        categories: {
          set: categoryConnections,
        },
        references: {
          deleteMany: {},
          create: referenceCreates,
        },
      },
      create: {
        slug: article.slug,
        title: article.title,
        summary: article.summary,
        content: article.content,
        author: article.author,
        date: publishedDate,
        readTimeMinutes: article.readTimeMinutes,
        status: article.status || "PUBLISHED",
        tags: article.tags || [],
        categories: {
          connect: categoryConnections,
        },
        references: {
          create: referenceCreates,
        },
      },
    });

    seededCount++;
  }

  console.log(`✅ ${seededCount} news articles seeded successfully.`);
}

async function main() {
  await seedAdminUser();
  await seedNews();
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
