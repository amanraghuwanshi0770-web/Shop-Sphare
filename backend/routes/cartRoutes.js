import express from "express"
import { createCart, deleteCart, getCart, updateCart } from "../controllers/cartController.js"
import auth from "../middlewares/auth.js"

const router = express.Router()

router.get("/getCart", auth ,getCart)
router.post("/createCart", auth ,createCart)
router.put("/updateCart/:id", auth ,updateCart)
router.delete("/deleteCart/:id", auth ,deleteCart)

export default router
