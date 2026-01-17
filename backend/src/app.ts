import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env";
import { adminRouter } from "./routes/admin";
import { authRouter } from "./routes/auth";
import { courseRouter } from "./routes/courses";
import "./email/transporter";

export const app = express();

app.use(
  cors({
    origin: env.corsOrigins,
  }),
);
app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "boxsploit-training-backend" });
});

app.use("/api/auth", authRouter);
app.use("/api/courses", courseRouter);
app.use("/api/admin", adminRouter);
