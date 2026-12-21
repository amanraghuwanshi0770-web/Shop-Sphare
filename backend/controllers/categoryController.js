import mongoose from "mongoose";
import Category from "../models/categoryModel.js";

const toSlug = (name) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const createCategory = async (req, res) => {
    try {
        const { name, parentCategory, image } = req.body || {};
        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required"
            });
        }

        const slug = toSlug(name);
        const existingCategory = await Category.findOne({ slug });

        if (existingCategory) {
            return res.status(400).json({
                success: false,
                message: "Category already exists"
            });
        }

        let normalizedParent = null;
        if (parentCategory && String(parentCategory).trim() !== "") {
            if (!mongoose.Types.ObjectId.isValid(parentCategory)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid parentCategory ID"
                });
            }
            normalizedParent = parentCategory;
        }

        const category = await Category.create({
            name: name.trim(),
            slug,
            parentCategory: normalizedParent,
            image: req.file ? `/uploads/${req.file.filename}` : (typeof image === "string" ? image : "")
        });

        return res.status(201).json({
            success: true,
            message: "Category created successfully",
            category
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: "Category already exists" });
        }
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getAllCategory = async (req, res) => {
    try {
        const categories = await Category.find()
            .populate("parentCategory", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json(categories);
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getMainCategory = async (req, res) => {
    try {
        const categories = await Category.find({
            parentCategory: null
        }).sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            categories
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getSubCategory = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.categoryId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID"
            });
        }
        const categories = await Category.find({
            parentCategory: req.params.categoryId
        }).sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            categories
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getCategoryById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID"
            });
        }
        const category = await Category.findById(req.params.id)
            .populate("parentCategory", "name");

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        return res.status(200).json({
            success: true,
            category
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateCategory = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID"
            });
        }

        const updates = { ...(req.body || {}) };
        if (typeof updates.name === "string" && updates.name.trim()) {
            updates.name = updates.name.trim();
            if (!updates.slug) {
                updates.slug = toSlug(updates.name);
            }
        }
        if ("parentCategory" in updates) {
            if (!updates.parentCategory || String(updates.parentCategory).trim() === "") {
                updates.parentCategory = null;
            } else if (!mongoose.Types.ObjectId.isValid(updates.parentCategory)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid parentCategory ID"
                });
            }
        }
        if (req.file) {
            updates.image = `/uploads/${req.file.filename}`;
        }

        const category = await Category.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        );

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Category updated successfully",
            category
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: "Category slug already exists" });
        }
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const deleteCategory = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID"
            });
        }
        const category = await Category.findByIdAndDelete(req.params.id);
        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export {
    createCategory,
    getAllCategory,
    getMainCategory,
    updateCategory,
    deleteCategory,
    getSubCategory,
    getCategoryById
};