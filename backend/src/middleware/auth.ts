import { NextFunction, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AuthenticatedRequest, AuthenticatedUser } from "../types";

type TokenPayload = {
  sub: string;
  role: string;
  email: string;
  name: string;
};

export function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing token" });
  }

  const token = header.replace("Bearer ", "");

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as TokenPayload;
    const user: AuthenticatedUser = {
      id: decoded.sub,
      role: decoded.role as AuthenticatedUser["role"],
      email: decoded.email,
      name: decoded.name,
    };
    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

export function optionalAuthenticate(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next();
  }

  const token = header.replace("Bearer ", "");

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as TokenPayload;
    const user: AuthenticatedUser = {
      id: decoded.sub,
      role: decoded.role as AuthenticatedUser["role"],
      email: decoded.email,
      name: decoded.name,
    };
    req.user = user;
  } catch {
    // ignore invalid tokens to allow public access
  }

  return next();
}

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  if (req.user?.role !== "ADMIN") {
    return res.status(403).json({ message: "Admin only" });
  }
  return next();
}
