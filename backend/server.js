import "dotenv/config"
import dns from "node:dns"
import connectDB from "./confing/db.js"
import app from "./app.js"

dns.setServers(["8.8.8.8", "1.1.1.1"])

const PORT = process.env.PORT || 5000

const startServer = async () => {
  await connectDB()
  app.listen(PORT, () => {
    console.log(`Server running on PORT: ${PORT}`)
  })
}

startServer()