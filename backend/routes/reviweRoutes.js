import express from "express"
import { createReview, getProductReviews } from "../controllers/reviweController.js"
import protect from "../middlewares/auth.js";
const router = express.Router()

router.get("/:productId", getProductReviews);

router.post("/:productId", protect, createReview);

export default router;

