
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import userRoutes from "./routes/userRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import productsRoutes from "./routes/productRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import reviweRoutes from "./routes/reviweRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";

const app = express();

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is healthy"
  });
});

app.use("/api/v1/auth", userRoutes);
app.use("/api/v1/order", orderRoutes);
app.use("/api/v1/product", productsRoutes);
app.use("/api/v1/cart", cartRoutes);
app.use("/api/v1/reviwe", reviweRoutes);
app.use("/api/v1/category", categoryRoutes);

const frontendPath = path.join(__dirname, "../frontend/dist");

app.use(express.static(frontendPath));

app.use((req, res, next) => {
  if (req.method === "GET" && !req.path.startsWith("/api/")) {
    return res.sendFile(path.join(frontendPath, "index.html"));
  }

  next();
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

app.use((err, req, res, next) => {
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload"
    });
  }

  const status = err?.status || 500;

  return res.status(status).json({
    success: false,
    message: err?.message || "Internal server error"
  });
});

export default app;
