import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AuthenticatedUser } from "../types";

export function signUserToken(user: AuthenticatedUser) {
  return jwt.sign(
    {
      role: user.role,
      email: user.email,
      name: user.name,
    },
    env.jwtSecret,
    {
      subject: user.id,
      expiresIn: "7d",
    },
  );
}
