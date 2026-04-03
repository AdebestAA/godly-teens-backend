import express, { Request, Response, Express } from "express";
import cors from "cors";
import authRoute from "./modules/auth/auth.route";
import { globalErrorHandler } from "./middlewares/error.middleware";

const app: Express = express();

app.use(cors());
app.use(express.json());

app.use("/api", authRoute);

app.get("/", (req: Request, res: Response) => {
  res.send("server is already running");
});

app.get("/health", (req: Request, res: Response) => {
  res.json({ success: true, message: "API is healthy" });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found or method not found",
  });
});

app.use(globalErrorHandler);

export default app;
