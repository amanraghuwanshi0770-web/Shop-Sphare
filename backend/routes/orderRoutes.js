import { Router } from "express";
import protect from "../middlewares/auth.js";
import { createOrder, getMyOrders } from "../controllers/orderController.js";

const router = Router();

router.post("/createOrder", protect, createOrder)
router.get("/getMyOrders", protect, getMyOrders)

export default router;
