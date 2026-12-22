import express from 'express'

import {createCategory,getAllCategory,
     getMainCategory,updateCategory, deleteCategory,
     getSubCategory,getCategoryById}
     from '../controllers/categoryController.js'

import protect from '../middlewares/auth.js'
import role from '../middlewares/role.js'

const router = express.Router()

router.get("/", getAllCategory)
router.get("/main", getMainCategory)

router.get("/:categoryId/subcategories", getSubCategory)
router.get("/:id", getCategoryById)

router.post("/", protect, role("admin"), createCategory)
router.put("/:id", protect, role("admin"),  updateCategory)
router.delete("/:id", protect, role("admin"), deleteCategory);

export default router;