import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { authenticate } from "../middleware/auth";
import { AuthenticatedRequest } from "../types";
import { sendVerificationEmail, generateVerificationToken } from "../email/sendVerification";
import { signUserToken } from "../utils/token";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid input", issues: parsed.error.flatten() });
  }

  const { email, password, name } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ message: "Email already registered" });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { email, passwordHash, name, emailVerified: false },
  });

  const tokenValue = generateVerificationToken();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24);
  await prisma.verificationToken.create({
    data: {
      token: tokenValue,
      userId: user.id,
      expiresAt,
    },
  });

  try {
    await sendVerificationEmail(user.email, tokenValue);
  } catch (err) {
    console.error("Failed to send verification email", err);
  }

  return res.status(201).json({
    message: "Verification email sent. Please check your inbox.",
    email: user.email,
  });
});

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid input", issues: parsed.error.flatten() });
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  // Admins bypass verification; auto-mark verified if missing
  if (user.role !== "ADMIN" && !user.emailVerified) {
    return res.status(403).json({ message: "Email not verified" });
  }
  if (user.role === "ADMIN" && !user.emailVerified) {
    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: true },
    });
  }

  const token = signUserToken({
    id: user.id,
    role: user.role,
    email: user.email,
    name: user.name,
  });

  return res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      emailVerified: user.emailVerified,
    },
  });
});

authRouter.get("/me", authenticate, async (req: AuthenticatedRequest, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: { id: true, email: true, name: true, role: true, createdAt: true, emailVerified: true },
  });

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.json({ user });
});

const verifySchema = z.object({
  token: z.string().min(10),
});

authRouter.post("/verify", async (req, res) => {
  const parsed = verifySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid token" });
  }
  const { token } = parsed.data;

  const record = await prisma.verificationToken.findUnique({
    where: { token },
  });

  if (!record) {
    return res.status(404).json({ message: "Invalid or expired token" });
  }
  if (record.expiresAt < new Date()) {
    await prisma.verificationToken.delete({ where: { token } });
    return res.status(400).json({ message: "Token expired" });
  }

  const user = await prisma.user.update({
    where: { id: record.userId },
    data: { emailVerified: true, verificationTokens: { deleteMany: {} } },
  });

  const signed = signUserToken({
    id: user.id,
    role: user.role,
    email: user.email,
    name: user.name,
  });

  return res.json({
    token: signed,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      emailVerified: user.emailVerified,
    },
  });
});
