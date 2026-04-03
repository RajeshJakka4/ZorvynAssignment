import express from "express";
import path from "node:path";
import { Database } from "better-sqlite3";
import { authenticate } from "./middleware/auth";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { createDashboardRouter } from "./routes/dashboardRoutes";
import { createHealthRouter } from "./routes/healthRoutes";
import { createRecordRouter } from "./routes/recordRoutes";
import { createUserRouter } from "./routes/userRoutes";

export function createApp(db: Database) {
  const app = express();

  app.use(express.json());
  app.use(express.static(path.join(process.cwd(), 'frontend')));
  app.use(createHealthRouter());
  app.use(authenticate(db));

  app.use("/api/users", createUserRouter(db));
  app.use("/api/records", createRecordRouter(db));
  app.use("/api/dashboard", createDashboardRouter(db));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
