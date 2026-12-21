import express from "express";

import {
  createproduct,
  deleteProduct,
  getProductById,
  getProducts,
  updateProducts,
} from "../controllers/productController.js";

import auth from "../middlewares/auth.js";
import role from "../middlewares/role.js";
import upload from "../middlewares/upload.js";

const router = express.Router();

router.get("/getProducts", getProducts);
router.get("/getProduct/:id", getProductById);

router.post("/createproduct", auth, role("admin"), upload.array("image", 5), createproduct);

router.put("/updateProducts/:id", auth, role("admin"), upload.array("image", 5), updateProducts);

router.delete("/deleteProduct/:id", auth, role("admin"), deleteProduct);

export default router;
