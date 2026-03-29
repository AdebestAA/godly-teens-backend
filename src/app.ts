import express, { Request, Response, Express } from "express";
import authRoute from "./modules/auth/auth.route";
const app: Express = express();

app.use(express.json());

// api/auth/signup
app.use("/api", authRoute);

// root
app.get("/", (req: Request, res: Response) => {
  res.send("server is already running");
});
// health check
app.get("/health", (req: Request, res: Response) => {
  res.json({ success: true, message: "API is healthy" });
});
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found or method not found",
  });
});

export default app;
