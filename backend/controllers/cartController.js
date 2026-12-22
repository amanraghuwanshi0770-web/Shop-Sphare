import mongoose from "mongoose";
import Cart from "../models/cartModel.js";
import Product from "../models/productModel.js";

const cleanCartProducts = async (cart) => {
    if (!cart) return null;
    const validProducts = cart.products.filter((item) => item.product !== null);
    if (validProducts.length !== cart.products.length) {
        cart.products = validProducts;
        await cart.save();
    }
    return cart;
};

export const getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.userId })
            .populate("products.product");

        await cleanCartProducts(cart);

        return res.status(200).json({
            success: true,
            message: "Cart retrieved successfully",
            cart
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to retrieve cart",
            error: error.message
        });
    }
};

export const createCart = async (req, res) => {
    try {
        const { product, quantity } = req.body || {};
        const userId = req.userId;

        if (!product || quantity === undefined) {
            return res.status(400).json({
                success: false,
                message: "Product and quantity are required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(product)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const parsedQuantity = Number(quantity);
        if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive integer"
            });
        }

        const productExists = await Product.findById(product);

        if (!productExists) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        if (productExists.stock <= 0) {
            return res.status(400).json({
                success: false,
                message: "Product is out of stock"
            });
        }

        let cart = await Cart.findOne({ user: userId });

        if (cart) {
            const existingItem = cart.products.find(
                (item) => item.product.toString() === String(product)
            );

            if (existingItem) {
                existingItem.quantity += parsedQuantity;
            } else {
                cart.products.push({ product, quantity: parsedQuantity });
            }

            await cart.save();
        } else {
            cart = await Cart.create({
                user: userId,
                products: [{ product, quantity: parsedQuantity }]
            });
        }

        await cart.populate("products.product");

        return res.status(201).json({
            success: true,
            message: "Item added to cart successfully",
            cart
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to add item to cart",
            error: error.message
        });
    }
};

export const updateCart = async (req, res) => {
    try {
        const product = req.body?.product || req.params.id;
        const { quantity } = req.body || {};
        const userId = req.userId;

        if (!product || quantity === undefined) {
            return res.status(400).json({
                success: false,
                message: "Product and quantity are required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(product)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const parsedQuantity = Number(quantity);
        if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be at least 1"
            });
        }

        const cart = await Cart.findOneAndUpdate(
            {
                user: userId,
                "products.product": product
            },
            {
                $set: { "products.$.quantity": parsedQuantity }
            },
            {
                new: true,
                runValidators: true
            }
        ).populate("products.product");

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Cart item updated successfully",
            cart
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to update cart item",
            error: error.message
        });
    }
};


export const deleteCart = async (req, res) => {
    try {
        const product = req.body?.product || req.params.id;
        const userId = req.userId;

        if (!product) {
            return res.status(400).json({
                success: false,
                message: "Product is required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(product)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const cart = await Cart.findOneAndUpdate(
            { user: userId },
            { $pull: { products: { product } } },
            { returnDocument: "after" }
        ).populate("products.product");

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Item removed from cart successfully",
            cart
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to remove item from cart",
            error: error.message
        });
    }
};