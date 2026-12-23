import mongoose from "mongoose";
import Product from "../models/productModel.js";
import redis from "../confing/redis.js"
const toSlug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const normalizeImages = (req) => {
  if (Array.isArray(req.files) && req.files.length > 0) {
    return req.files.map((f) => `/uploads/${f.filename}`);
  }
  if (req.file) {
    return [`/uploads/${req.file.filename}`];
  }
  const { image } = req.body || {};
  if (Array.isArray(image)) {
    return image.filter(Boolean);
  }
  if (typeof image === "string" && image.trim()) {
    return [image.trim()];
  }
  return [];
};

const createproduct = async (req, res) => {
  try {
    const { name, slug, description, price, stock, category } = req.body || {};

    if (!name?.trim() || !description?.trim() || !category?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name, description, and category are required",
      });
    }

    const parsedPrice = Number(price);
    const parsedStock = Number(stock);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number",
      });
    }
    if (!Number.isFinite(parsedStock) || parsedStock < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a valid non-negative number",
      });
    }

    const finalSlug = slug?.trim() ? toSlug(slug) : toSlug(name);

    const product = await Product.create({
      name: name.trim(),
      slug: finalSlug,
      description: description.trim(),
      price: parsedPrice,
      stock: parsedStock,
      category: category.trim(),
      image: normalizeImages(req),
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Product with this slug already exists",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Failed to create product",
      error: error.message,
    });
  }
};


const getProducts = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

    const cachedProducts = await redis.get("products:all");
    const skip = (page - 1) * limit;

    if(cachedProducts){
      return res.status(200).json({
        success: true,
        message: "Products fetched successfully (from cache)",
        products: JSON.parse(cachedProducts)
      });
    }

    const products = await Product.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    await redis.set("products:all", JSON.stringify(products), "EX", 300);

    const totalProducts = await Product.countDocuments();
    const totalPages = Math.ceil(totalProducts / limit);


    return res.status(200).json({
      success: true,
      message: "Products fetched successfully",
      products,
      pagination: {
        currentPage: page,
        totalPages,
        totalProducts,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
      error: error.message,
    });
  }
};

const getProductById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Product fetched successfully",
      product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
      error: error.message,
    });
  }
};

const updateProducts = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const updates = { ...(req.body || {}) };
    if (typeof updates.name === "string") 
      updates.name = updates.name.trim();

    if (typeof updates.description === "string") 
      updates.description = updates.description.trim();

    if (typeof updates.category === "string") 
      updates.category = updates.category.trim();
    
    if (typeof updates.slug === "string" && updates.slug.trim()) {
      updates.slug = toSlug(updates.slug);
    }
    if (updates.price !== undefined) {
      const parsedPrice = Number(updates.price);
      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({ success: false, message: "Invalid price" });
      }
      updates.price = parsedPrice;
    }
    if (updates.stock !== undefined) {
      const parsedStock = Number(updates.stock);
      if (!Number.isFinite(parsedStock) || parsedStock < 0) {
        return res.status(400).json({ success: false, message: "Invalid stock" });
      }
      updates.stock = parsedStock;
    }
    if ((Array.isArray(req.files) && req.files.length > 0) || req.file) {
      updates.image = normalizeImages(req);
    } else if ("image" in updates) {
      updates.image = Array.isArray(updates.image)
        ? updates.image.filter(Boolean)
        : typeof updates.image === "string" && updates.image.trim()
          ? [updates.image.trim()]
          : [];
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Product with this slug already exists",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Failed to update product",
      error: error.message,
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
      product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
      error: error.message,
    });
  }
};

export { getProducts, getProductById, createproduct, updateProducts, deleteProduct };
