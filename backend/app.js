import express from "express"
import cors from "cors"
import path from "path"
import userRoutes from "./routes/userRoutes.js"
import orderRoutes from "./routes/orderRoutes.js"
import productsRoutes from './routes/productRoutes.js'
import cartRoutes from './routes/cartRoutes.js'
import reviweRoutes from './routes/reviweRoutes.js'
import categoryRoutes from "./routes/categoryRoutes.js"

const app = express()
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use("/uploads", express.static(path.join(__dirname, "uploads")))

app.get("/", (req, res) => {
  res.send("ShopSphere Backend is running...")
})

app.get("/api/v1/health", (req, res) => {
  res.status(200).json({ success: true, message: "API is healthy" })
})

app.use("/api/v1/auth", userRoutes)
app.use("/api/v1/order", orderRoutes)
app.use("/api/v1/product", productsRoutes)
app.use("/api/v1/cart", cartRoutes)
app.use("/api/v1/reviwe", reviweRoutes)
app.use("/api/v1/category", categoryRoutes)

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  })
})

app.use((err, req, res, next) => {
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload"
    })
  }
  
  const status = err?.status || 500
  return res.status(status).json({
    success: false,
    message: err?.message || "Internal server error"
  })
})

export default app
