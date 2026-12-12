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

interface SeedGalleryCollection {
  slug: string;
  title: string;
  description: string;
  category?: string;
  tags?: string[];
  featured?: boolean;
  rotationFrequency?: string;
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
  imageUrl?: string | null;
  coverImageCaption?: string | null;
  photographer?: string | null;
  creditUrl?: string | null;
  galleryCollectionSlug?: string | null;
}

interface NewsSeedPayload {
  categories: SeedCategory[];
  galleryCollections?: SeedGalleryCollection[];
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

async function seedNewsAndGallery() {
  const dataPath = path.join(__dirname, "data", "news-seed.json");
  if (!fs.existsSync(dataPath)) {
    console.warn(
      `⚠️ News seed file not found at ${dataPath}, skipping news & gallery seed.`,
    );
    return;
  }

  const raw = fs.readFileSync(dataPath, "utf-8");
  const payload: NewsSeedPayload = JSON.parse(raw);

  // 1. Categorías de noticias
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

  // 2. Colecciones de galería relacionadas
  const collections = payload.galleryCollections || [];
  const collectionIdBySlug = new Map<string, string>();

  if (collections.length > 0) {
    console.log(`🖼️  Seeding ${collections.length} gallery collections...`);
    for (const col of collections) {
      const savedCol = await prisma.galleryCollection.upsert({
        where: { slug: col.slug },
        update: {
          title: col.title,
          description: col.description,
          category: col.category ?? null,
          tags: col.tags ?? [],
          featured: Boolean(col.featured),
          rotationFrequency: col.rotationFrequency || "semanal",
        },
        create: {
          slug: col.slug,
          title: col.title,
          description: col.description,
          category: col.category ?? null,
          tags: col.tags ?? [],
          featured: Boolean(col.featured),
          rotationFrequency: col.rotationFrequency || "semanal",
        },
      });
      collectionIdBySlug.set(savedCol.slug || col.slug, savedCol.id);
    }
  }

  // 3. Noticias + Imágenes sincronizadas en Galería
  console.log(
    `📰 Seeding ${payload.articles.length} news articles & gallery images...`,
  );
  let seededArticles = 0;
  let seededImages = 0;

  for (let idx = 0; idx < payload.articles.length; idx++) {
    const article = payload.articles[idx];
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

    const savedArticle = await prisma.newsArticle.upsert({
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
        ...(article.imageUrl ? { imageUrl: article.imageUrl } : {}),
        ...(article.coverImageCaption
          ? { coverImageCaption: article.coverImageCaption }
          : {}),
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
        imageUrl: article.imageUrl ?? null,
        coverImageCaption: article.coverImageCaption ?? null,
        categories: {
          connect: categoryConnections,
        },
        references: {
          create: referenceCreates,
        },
      },
    });
    seededArticles++;

    // Vincular o dejar pendiente en GalleryImage (sourceType = "NEWS", sourceId = article.id)
    if (article.imageUrl && article.imageUrl.trim() !== "") {
      const targetCollectionId = article.galleryCollectionSlug
        ? (collectionIdBySlug.get(article.galleryCollectionSlug) ?? null)
        : null;
      const galleryStatus = targetCollectionId ? "LINKED" : "PENDING";

      const existingImage = await prisma.galleryImage.findFirst({
        where: {
          sourceType: "NEWS",
          sourceId: savedArticle.id,
        },
      });

      if (existingImage) {
        await prisma.galleryImage.update({
          where: { id: existingImage.id },
          data: {
            url: article.imageUrl,
            alt: article.title,
            caption: article.coverImageCaption ?? article.summary,
            photographer: article.photographer ?? article.author,
            creditUrl: article.creditUrl ?? null,
            tags: article.tags || [],
            capturedAt: publishedDate,
            collectionId: existingImage.collectionId ?? targetCollectionId,
            status:
              existingImage.collectionId || targetCollectionId
                ? "LINKED"
                : "PENDING",
          },
        });
      } else {
        await prisma.galleryImage.create({
          data: {
            url: article.imageUrl,
            alt: article.title,
            caption: article.coverImageCaption ?? article.summary,
            photographer: article.photographer ?? article.author,
            creditUrl: article.creditUrl ?? null,
            tags: article.tags || [],
            capturedAt: publishedDate,
            order: idx,
            featured: idx < 6,
            status: galleryStatus,
            sourceType: "NEWS",
            sourceId: savedArticle.id,
            collectionId: targetCollectionId,
          },
        });
      }
      seededImages++;
    }
  }

  console.log(
    `✅ ${seededArticles} news articles and ${seededImages} gallery images seeded successfully.`,
  );
}

async function main() {
  await seedAdminUser();
  await seedNewsAndGallery();
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
