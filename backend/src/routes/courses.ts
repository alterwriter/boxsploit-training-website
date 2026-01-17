import { Router } from "express";
import { prisma } from "../db";
import { authenticate, optionalAuthenticate } from "../middleware/auth";
import { AuthenticatedRequest } from "../types";

export const courseRouter = Router();

courseRouter.get("/", optionalAuthenticate, async (req: AuthenticatedRequest, res) => {
  const search = typeof req.query.q === "string" ? req.query.q : undefined;
  const type = typeof req.query.type === "string" ? req.query.type : undefined;
  const level = typeof req.query.level === "string" ? req.query.level : undefined;
  const category = typeof req.query.category === "string" ? req.query.category : undefined;

  const courses = await prisma.course.findMany({
    where: {
      published: true,
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { summary: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(category ? { category } : {}),
      ...(level ? { level } : {}),
      ...(type === "premium" ? { isPremium: true } : {}),
      ...(type === "free" ? { isPremium: false } : {}),
    },
    select: {
      id: true,
      title: true,
      slug: true,
      summary: true,
      category: true,
      level: true,
      isPremium: true,
      price: true,
      delivery: true,
      coverImage: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  let enrolledCourseIds: Set<string> = new Set();
  if (req.user) {
    const enrollments = await prisma.enrollment.findMany({
      where: { userId: req.user.id },
      select: { courseId: true },
    });
    enrolledCourseIds = new Set(enrollments.map((item) => item.courseId));
  }

  return res.json({
    courses: courses.map((course) => ({
      ...course,
      isEnrolled: enrolledCourseIds.has(course.id),
    })),
  });
});

courseRouter.get("/:slug", optionalAuthenticate, async (req: AuthenticatedRequest, res) => {
  const { slug } = req.params;
  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      modules: {
        orderBy: { order: "asc" },
      },
    },
  });

  if (!course) {
    return res.status(404).json({ message: "Course not found" });
  }

  const enrollment = req.user
    ? await prisma.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId: req.user.id,
            courseId: course.id,
          },
        },
      })
    : null;

  const locked = course.isPremium && !enrollment;

  return res.json({
    course: {
      ...course,
      isEnrolled: Boolean(enrollment),
      locked,
      modules: course.modules.map((module) => ({
        ...module,
        locked,
      })),
    },
  });
});

courseRouter.post("/:slug/enroll", authenticate, async (req: AuthenticatedRequest, res) => {
  const { slug } = req.params;
  const course = await prisma.course.findUnique({ where: { slug } });
  if (!course) {
    return res.status(404).json({ message: "Course not found" });
  }

  const enrollment = await prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId: req.user!.id,
        courseId: course.id,
      },
    },
    update: {},
    create: {
      userId: req.user!.id,
      courseId: course.id,
    },
  });

  return res.status(201).json({ enrollment });
});
