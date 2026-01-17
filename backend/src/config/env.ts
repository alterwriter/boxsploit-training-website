import dotenv from "dotenv";

dotenv.config();

const port = Number(process.env.PORT || 4000);
const jwtSecret = process.env.JWT_SECRET;
const corsOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(",").map((item) => item.trim())
  : ["http://localhost:5173", "http://localhost:4173"];

if (!jwtSecret) {
  throw new Error("JWT_SECRET is required");
}

export const env = {
  port,
  jwtSecret,
  corsOrigins,
};
