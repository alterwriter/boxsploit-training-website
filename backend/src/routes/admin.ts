import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { authenticate, requireAdmin } from "../middleware/auth";
import { AuthenticatedRequest } from "../types";

const moduleSchema = z.object({
  title: z.string().min(2),
  content: z.string().min(10),
  order: z.number().int().positive(),
  videoId: z.string().optional(),
});

const courseSchema = z.object({
  title: z.string().min(4),
  slug: z.string().min(4),
  summary: z.string().min(10),
  description: z.string().min(20),
  category: z.string().min(3),
  level: z.string().min(3),
  isPremium: z.boolean(),
  price: z.number().int().nonnegative().nullable().optional(),
  delivery: z.enum(["VIDEO", "PRACTICAL", "HYBRID"]),
  youtubeId: z.string().optional(),
  practicalGuide: z.string().optional(),
  coverImage: z.string().url().optional(),
  modules: z.array(moduleSchema).min(1),
});

export const adminRouter = Router();

adminRouter.use(authenticate, requireAdmin);

adminRouter.get("/overview", async (_req, res) => {
  const [users, courses, enrollments] = await Promise.all([
    prisma.user.count(),
    prisma.course.count(),
    prisma.enrollment.count(),
  ]);

  const latestEnrollments = await prisma.enrollment.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    include: {
      course: { select: { title: true, slug: true } },
      user: { select: { email: true, name: true } },
    },
  });

  return res.json({
    stats: { users, courses, enrollments },
    latestEnrollments,
  });
});

adminRouter.get("/users", async (_req, res) => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });
  return res.json({ users });
});

const updateUserSchema = z.object({
  role: z.enum(["USER", "ADMIN"]),
});

adminRouter.put("/users/:id", async (req: AuthenticatedRequest, res) => {
  const parsed = updateUserSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid input", issues: parsed.error.flatten() });
  }
  const { id } = req.params;

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const updated = await prisma.user.update({
    where: { id },
    data: { role: parsed.data.role },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });

  return res.json({ user: updated });
});

adminRouter.delete("/users/:id", async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  if (req.user?.id === id) {
    return res.status(400).json({ message: "Admins cannot delete their own account" });
  }
  const exists = await prisma.user.findUnique({ where: { id } });
  if (!exists) {
    return res.status(404).json({ message: "User not found" });
  }
  await prisma.user.delete({ where: { id } });
  return res.status(204).send();
});

adminRouter.post("/courses", async (req, res) => {
  const parsed = courseSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid input", issues: parsed.error.flatten() });
  }

  const existing = await prisma.course.findUnique({ where: { slug: parsed.data.slug } });
  if (existing) {
    return res.status(409).json({ message: "Slug already in use" });
  }

  const course = await prisma.course.create({
    data: {
      title: parsed.data.title,
      slug: parsed.data.slug,
      summary: parsed.data.summary,
      description: parsed.data.description,
      category: parsed.data.category,
      level: parsed.data.level,
      isPremium: parsed.data.isPremium,
      price: parsed.data.price ?? null,
      delivery: parsed.data.delivery,
      youtubeId: parsed.data.youtubeId,
      practicalGuide: parsed.data.practicalGuide,
      coverImage: parsed.data.coverImage,
      modules: { create: parsed.data.modules },
    },
  });

  return res.status(201).json({ course });
});

adminRouter.put("/courses/:id", async (req, res) => {
  const parsed = courseSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid input", issues: parsed.error.flatten() });
  }

  const { id } = req.params;

  const exists = await prisma.course.findUnique({ where: { id } });
  if (!exists) {
    return res.status(404).json({ message: "Course not found" });
  }

  if (parsed.data.slug !== exists.slug) {
    const slugConflict = await prisma.course.findUnique({ where: { slug: parsed.data.slug } });
    if (slugConflict && slugConflict.id !== id) {
      return res.status(409).json({ message: "Slug already in use" });
    }
  }

  const course = await prisma.course.update({
    where: { id },
    data: {
      title: parsed.data.title,
      slug: parsed.data.slug,
      summary: parsed.data.summary,
      description: parsed.data.description,
      category: parsed.data.category,
      level: parsed.data.level,
      isPremium: parsed.data.isPremium,
      price: parsed.data.price ?? null,
      delivery: parsed.data.delivery,
      youtubeId: parsed.data.youtubeId,
      practicalGuide: parsed.data.practicalGuide,
      coverImage: parsed.data.coverImage,
      modules: {
        deleteMany: {},
        create: parsed.data.modules,
      },
    },
  });

  return res.json({ course });
});

adminRouter.delete("/courses/:id", async (req, res) => {
  const { id } = req.params;
  const exists = await prisma.course.findUnique({ where: { id } });
  if (!exists) {
    return res.status(404).json({ message: "Course not found" });
  }
  await prisma.course.delete({ where: { id } });
  return res.status(204).send();
});
