import { UserRole } from "@prisma/client";
import { Request } from "express";

export type AuthenticatedUser = {
  id: string;
  role: UserRole;
  email: string;
  name: string;
};

export type AuthenticatedRequest = Request & {
  user?: AuthenticatedUser;
};
